"use client"
/* eslint-disable react-hooks/set-state-in-effect -- checkout effects synchronize remote CEP and freight state. */

import { useCallback, useEffect, useRef, useState } from "react"
import { FormProvider, useForm, useWatch } from "react-hook-form"
import { useRouter } from "next/navigation"

import { CheckoutPaymentStep } from "@/components/checkout/checkout-payment-step"
import { CheckoutPersonalStep } from "@/components/checkout/checkout-personal-step"
import { CheckoutShippingStep } from "@/components/checkout/checkout-shipping-step"
import { CheckoutStepper } from "@/components/checkout/checkout-stepper"
import { CheckoutSummary } from "@/components/checkout/checkout-summary"
import { Button } from "@/components/ui/button"
import { useCart } from "@/hooks/use-cart"
import { useSession } from "@/hooks/use-session"
import { saveOrderHistory } from "@/lib/order"
import { formatCep, formatCpf, formatPhone, onlyDigits } from "@/lib/formats"
import {
  quoteAmount,
  quoteMethod,
  readStoredShippingQuote,
  saveStoredShippingQuote,
  shippingItemsSignature,
} from "@/lib/shipping-quote"
import { trackUsageEvent } from "@/lib/telemetry"
import {
  createCheckoutOrder,
  getCheckoutShipping,
  getCheckoutUser,
  lookupCheckoutCep,
  normalizeShippingOptions,
  updateCheckoutProfile,
} from "@/services/checkout"
import { tokenizeCheckoutCard } from "@/services/mercado-pago"
import type { CheckoutStep, CheckoutValues } from "@/types/checkout"
import type { ShippingQuote } from "@/types/shipping"

const emptyValues: Partial<CheckoutValues> = {
  customerName: "",
  customerEmail: "",
  customerCpf: "",
  customerPhone: "",
  zipCode: "",
  street: "",
  number: "",
  complement: "",
  neighborhood: "",
  city: "",
  state: "",
  cardNumber: "",
  cardHolderName: "",
  cardExpiry: "",
  cardCcv: "",
}

export function CheckoutForm() {
  const router = useRouter()
  const {
    items,
    subtotal,
    discount,
    total: discountedSubtotal,
    coupon,
    clear,
  } = useCart()
  const { data: sessionUser } = useSession()
  const [currentStep, setCurrentStep] = useState<CheckoutStep>(0)
  const [shippingOptions, setShippingOptions] = useState<ShippingQuote[]>([])
  const [shippingMethod, setShippingMethod] = useState<string | null>(null)
  const [shippingStatus, setShippingStatus] = useState<
    "idle" | "loading" | "error"
  >("idle")
  const [cepStatus, setCepStatus] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle")
  const [submitError, setSubmitError] = useState("")
  const [pending, setPending] = useState(false)
  const [idempotencyKey, setIdempotencyKey] = useState<string | null>(null)
  const lastLookedUpCep = useRef("")
  const profileHydrated = useRef(false)
  const methods = useForm<CheckoutValues>({
    mode: "onBlur",
    defaultValues: { ...emptyValues, paymentMethod: "PIX" },
  })
  const {
    control,
    getValues,
    reset,
    setError,
    clearErrors,
    setValue,
    trigger,
    handleSubmit,
  } = methods
  const zipCode = useWatch({ control, name: "zipCode" }) ?? ""
  const cartItemsSignature = shippingItemsSignature(
    items.map((item) => ({
      variantId: item.variantId,
      quantity: item.quantity,
    }))
  )
  const selectedShipping = shippingOptions.find(
    (option) => quoteMethod(option) === shippingMethod
  )
  const shippingAmount = quoteAmount(selectedShipping)

  useEffect(() => {
    if (!sessionUser || profileHydrated.current) return
    reset({
      ...emptyValues,
      paymentMethod: getValues("paymentMethod") ?? "PIX",
      customerName: sessionUser.name ?? "",
      customerEmail: sessionUser.email ?? "",
      customerCpf: sessionUser.cpf ? formatCpf(sessionUser.cpf) : "",
      customerPhone: sessionUser.phoneNumber
        ? formatPhone(sessionUser.phoneNumber)
        : "",
    })
    profileHydrated.current = true
  }, [getValues, reset, sessionUser])

  useEffect(() => {
    const stored = readStoredShippingQuote()
    if (!stored || stored.itemsSignature !== cartItemsSignature) return
    setValue("zipCode", formatCep(stored.zipCode), { shouldValidate: true })
    setShippingOptions(stored.options)
    setShippingMethod(stored.selectedMethod ?? quoteMethod(stored.options[0]))
  }, [cartItemsSignature, setValue])

  useEffect(() => {
    const cleanCep = zipCode.replace(/\D/g, "")
    if (cleanCep.length !== 8) {
      lastLookedUpCep.current = ""
      setCepStatus("idle")
      setShippingOptions([])
      setShippingMethod(null)
      return
    }
    if (lastLookedUpCep.current === cleanCep) return
    lastLookedUpCep.current = cleanCep
    let active = true
    clearErrors("zipCode")
    setCepStatus("loading")
    setShippingStatus("loading")

    void (async () => {
      let address
      try {
        address = await lookupCheckoutCep(cleanCep)
      } catch {
        if (!active) return
        setCepStatus("error")
        setShippingStatus("idle")
        setShippingOptions([])
        setShippingMethod(null)
        setError("zipCode", {
          type: "validate",
          message: "Não encontramos esse CEP. Confira o número.",
        })
        return
      }

      if (!active) return
      setValue("street", address.street ?? "", { shouldValidate: true })
      setValue("neighborhood", address.neighborhood ?? "", {
        shouldValidate: true,
      })
      setValue("city", address.city ?? "", { shouldValidate: true })
      setValue("state", address.state ?? "", { shouldValidate: true })
      setCepStatus("success")

      try {
        const options = normalizeShippingOptions(
          await getCheckoutShipping(
            cleanCep,
            items.map((item) => ({
              variantId: item.variantId,
              quantity: item.quantity,
            }))
          )
        )
        if (!active) return
        const nextMethod = quoteMethod(options[0])
        setShippingOptions(options)
        setShippingMethod(nextMethod)
        setShippingStatus(options.length ? "idle" : "error")
        saveStoredShippingQuote({
          zipCode: cleanCep,
          itemsSignature: cartItemsSignature,
          scope: "cart",
          options,
          selectedMethod: nextMethod,
          savedAt: new Date().toISOString(),
        })
      } catch {
        if (!active) return
        setShippingOptions([])
        setShippingMethod(null)
        setShippingStatus("error")
      }
    })()

    return () => {
      active = false
    }
  }, [cartItemsSignature, clearErrors, items, setError, setValue, zipCode])

  const validateAndAdvance = useCallback(async () => {
    const fields: Array<keyof CheckoutValues> =
      currentStep === 0
        ? ["customerName", "customerEmail", "customerCpf", "customerPhone"]
        : ["zipCode", "street", "number", "neighborhood", "city", "state"]
    const valid = await trigger(fields)
    if (!valid) return
    if (currentStep === 1 && (!shippingMethod || !shippingOptions.length)) {
      setSubmitError("Escolha uma opção de frete para continuar.")
      return
    }
    setSubmitError("")
    setCurrentStep((step) => (step + 1) as CheckoutStep)
  }, [currentStep, shippingMethod, shippingOptions.length, trigger])

  async function submit(values: CheckoutValues) {
    if (!shippingMethod) return
    setPending(true)
    setSubmitError("")
    const key = idempotencyKey ?? `checkout-${crypto.randomUUID()}`
    if (!idempotencyKey) setIdempotencyKey(key)
    try {
      const currentUser = await getCheckoutUser()
      await updateCheckoutProfile(currentUser, values)
      const payment =
        values.paymentMethod === "CREDIT_CARD"
          ? await tokenizeCheckoutCard({
              cardNumber: onlyDigits(values.cardNumber),
              cardExpirationMonth: values.cardExpiry.slice(0, 2),
              cardExpirationYear: `20${values.cardExpiry.slice(3)}`,
              securityCode: values.cardCcv,
              cardholderName: values.cardHolderName,
              identificationType: "CPF",
              identificationNumber: onlyDigits(values.customerCpf),
            }).then(({ token, paymentMethodId, issuerId }) => ({
              method: "CARD",
              token: token.id,
              paymentMethodId,
              ...(issuerId === undefined ? {} : { issuerId }),
              installments: 1,
              payerEmail: values.customerEmail,
              payerDocument: onlyDigits(values.customerCpf),
            }))
          : {
              method: values.paymentMethod,
              installments: 1,
              payerEmail: values.customerEmail,
              payerDocument: onlyDigits(values.customerCpf),
            }
      const order = await createCheckoutOrder({
        values,
        shippingMethod,
        payment,
        couponCode: coupon?.code,
        idempotencyKey: key,
        items: items.map((item) => ({
          variantId: item.variantId,
          quantity: item.quantity,
        })),
      })
      const responseItems = (
        order.items?.length ? order.items : items
      ) as Array<{
        productName?: string
        name?: string
        quantity: number
        unitPrice?: number | string
        price?: number | string
      }>
      clear()
      saveOrderHistory({
        orderNumber: order.orderNumber,
        createdAt: order.createdAt,
        status: order.status,
        total: Number(
          order.total ?? order.totalAmount ?? subtotal + shippingAmount
        ),
        items: responseItems.map((item) => ({
          name: item.productName ?? item.name ?? "Produto",
          quantity: item.quantity,
          unitPrice: Number(item.unitPrice ?? item.price ?? 0),
        })),
      })
      trackUsageEvent("checkout_completed", {
        item_count: items.length,
        payment_method: values.paymentMethod,
        has_coupon: Boolean(coupon?.code),
      })
      router.push(`/pedido/sucesso/${order.orderNumber}`)
    } catch (cause) {
      const error = cause as { status?: number; message?: string }
      if (error.status && error.status >= 400) {
        router.push(
          `/checkout/falha?message=${encodeURIComponent(error.message ?? "Não foi possível criar o pedido.")}`
        )
        return
      }
      setSubmitError(
        error.message ??
          "Não foi possível criar o pedido. Seus dados foram preservados para uma nova tentativa."
      )
    } finally {
      setPending(false)
    }
  }

  const canSubmit = Boolean(
    items.length &&
    shippingMethod &&
    cepStatus !== "loading" &&
    shippingStatus !== "loading"
  )

  return (
    <FormProvider {...methods}>
      <div className="grid min-w-0 gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <form
          onSubmit={handleSubmit(submit)}
          noValidate
          className="grid min-w-0 gap-6"
        >
          <CheckoutStepper currentStep={currentStep} />
          {currentStep === 0 && <CheckoutPersonalStep />}
          {currentStep === 1 && (
            <CheckoutShippingStep
              cepStatus={cepStatus}
              shippingStatus={shippingStatus}
              shippingOptions={shippingOptions}
              shippingMethod={shippingMethod}
              onSelectShipping={setShippingMethod}
            />
          )}
          {currentStep === 2 && <CheckoutPaymentStep />}
          <div className="flex justify-between gap-3">
            <Button
              type="button"
              variant="outline"
              size="lg"
              disabled={currentStep === 0 || pending}
              onClick={() =>
                setCurrentStep((step) => (step - 1) as CheckoutStep)
              }
            >
              Voltar
            </Button>
            {currentStep < 2 && (
              <Button
                type="button"
                size="lg"
                onClick={() => void validateAndAdvance()}
              >
                Continuar
              </Button>
            )}
          </div>
        </form>
        <CheckoutSummary
          items={items}
          subtotal={subtotal}
          discount={discount}
          discountedSubtotal={discountedSubtotal}
          coupon={coupon}
          shippingAmount={shippingAmount}
          shippingMethod={shippingMethod}
          pending={pending}
          canSubmit={canSubmit && currentStep === 2}
          submitError={submitError}
          onSubmit={() => void handleSubmit(submit)()}
        />
      </div>
    </FormProvider>
  )
}
