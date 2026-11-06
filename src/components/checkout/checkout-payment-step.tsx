import { Controller, useFormContext } from "react-hook-form"

import { CheckoutField } from "@/components/checkout/checkout-field"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { formatCardExpiry, isValidCardExpiry } from "@/lib/formats"
import type { CheckoutValues, PaymentMethod } from "@/types/checkout"

export function CheckoutPaymentStep() {
  const { control } = useFormContext<CheckoutValues>()

  return (
    <section className="grid gap-4 rounded-2xl border border-border bg-card p-6 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <h2 className="text-xl">Pagamento</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Escolha como deseja pagar. A cobrança será criada após a confirmação.
        </p>
      </div>
      <Controller
        name="paymentMethod"
        control={control}
        render={({ field }) => (
          <label className="grid gap-2 text-xs font-bold tracking-wider text-muted-foreground uppercase sm:col-span-2">
            Forma de pagamento
            <Select
              value={field.value}
              onValueChange={(value) => field.onChange(value as PaymentMethod)}
              items={[
                { value: "PIX", label: "PIX" },
                { value: "BOLETO", label: "Boleto" },
                { value: "CREDIT_CARD", label: "Cartão de crédito" },
              ]}
            >
              <SelectTrigger className="h-11 bg-background font-normal normal-case">
                <SelectValue placeholder="Selecione uma forma" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="PIX">PIX</SelectItem>
                <SelectItem value="BOLETO">Boleto</SelectItem>
                <SelectItem value="CREDIT_CARD">Cartão de crédito</SelectItem>
              </SelectContent>
            </Select>
          </label>
        )}
      />
      <PaymentCardFields />
      <p className="text-xs leading-5 text-muted-foreground sm:col-span-2">
        O pagamento é criado pelo backend após a confirmação. Você será
        direcionado para a cobrança quando houver um link disponível.
      </p>
    </section>
  )
}

function PaymentCardFields() {
  const { watch } = useFormContext<CheckoutValues>()
  if (watch("paymentMethod") !== "CREDIT_CARD") return null

  return (
    <>
      <div className="sm:col-span-2">
        <CheckoutField
          name="cardNumber"
          label="Número do cartão"
          inputMode="numeric"
          options={{
            minLength: { value: 12, message: "Informe o número do cartão." },
          }}
        />
      </div>
      <CheckoutField name="cardHolderName" label="Nome no cartão" />
      <CheckoutField
        name="cardCcv"
        label="CVV"
        inputMode="numeric"
        options={{ minLength: { value: 3, message: "CVV inválido." } }}
      />
      <CheckoutField
        name="cardExpiry"
        label="Validade (MM/AA)"
        inputMode="numeric"
        formatter={formatCardExpiry}
        options={{
          validate: (value) =>
            isValidCardExpiry(String(value)) || "Informe uma validade válida.",
        }}
      />
    </>
  )
}
