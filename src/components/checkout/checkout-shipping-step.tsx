import { CheckoutField } from "@/components/checkout/checkout-field"
import { formatCep, isValidCep } from "@/lib/formats"
import { quoteAmount, quoteMethod } from "@/lib/shipping-quote"
import { formatMoney } from "@/lib/pricing"
import type { ShippingQuote } from "@/types/shipping"

type CheckoutShippingStepProps = {
  cepStatus: "idle" | "loading" | "success" | "error"
  shippingStatus: "idle" | "loading" | "error"
  shippingOptions: ShippingQuote[]
  shippingMethod: string | null
  onSelectShipping: (method: string) => void
}

export function CheckoutShippingStep({
  cepStatus,
  shippingStatus,
  shippingOptions,
  shippingMethod,
  onSelectShipping,
}: CheckoutShippingStepProps) {
  const addressLocked = cepStatus === "loading"

  return (
    <section className="grid gap-4 rounded-2xl border border-border bg-card p-6 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <h2 className="text-xl">Entrega</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Informe o endereço e escolha a opção de frete para continuar.
        </p>
      </div>
      <div className="sm:col-span-2">
        <CheckoutField
          name="zipCode"
          label="CEP"
          inputMode="numeric"
          formatter={formatCep}
          options={{
            validate: (value) =>
              isValidCep(String(value)) || "Informe um CEP válido.",
          }}
        />
      </div>
      {cepStatus === "loading" && (
        <p className="text-xs text-primary sm:col-span-2">
          Buscando endereço pelo CEP…
        </p>
      )}
      {cepStatus === "error" && (
        <p className="text-xs text-destructive sm:col-span-2">
          Não foi possível preencher o endereço automaticamente. Confira o CEP e
          preencha os campos manualmente.
        </p>
      )}
      {shippingStatus === "error" && (
        <p className="text-xs text-destructive sm:col-span-2">
          Não encontramos frete para esse CEP.
        </p>
      )}
      {shippingStatus === "loading" && (
        <p className="text-xs text-primary sm:col-span-2">
          Consultando opções de frete…
        </p>
      )}
      <CheckoutField name="street" label="Rua" disabled={addressLocked} />
      <CheckoutField name="number" label="Número" disabled={addressLocked} />
      <CheckoutField
        name="complement"
        label="Complemento"
        options={{ required: false }}
      />
      <CheckoutField
        name="neighborhood"
        label="Bairro"
        disabled={addressLocked}
      />
      <CheckoutField name="city" label="Cidade" disabled={addressLocked} />
      <CheckoutField
        name="state"
        label="UF"
        disabled={addressLocked}
        options={{ maxLength: 2 }}
      />
      {shippingOptions.length > 0 && (
        <fieldset className="grid gap-3 sm:col-span-2">
          <legend className="text-xs font-bold tracking-wider text-muted-foreground uppercase">
            Opção de frete
          </legend>
          {shippingOptions.map((option, index) => {
            const method = quoteMethod(option) ?? `frete-${index}`
            return (
              <label
                key={`${method}-${option.providerServiceId ?? index}`}
                className={`flex cursor-pointer items-center justify-between gap-4 rounded-xl border p-4 transition-colors ${shippingMethod === method ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"}`}
              >
                <span className="flex items-start gap-3">
                  <input
                    type="radio"
                    name="shippingOption"
                    value={method}
                    checked={shippingMethod === method}
                    onChange={() => onSelectShipping(method)}
                    className="mt-1 accent-primary"
                  />
                  <span>
                    <span className="block text-sm font-semibold">
                      {method}
                    </span>
                    <span className="mt-1 block text-xs text-muted-foreground">
                      {option.estimatedDays
                        ? `Entrega em até ${option.estimatedDays} dias`
                        : "Prazo informado pelo transportador"}
                    </span>
                  </span>
                </span>
                <span className="shrink-0 text-sm font-bold">
                  {formatMoney(quoteAmount(option))}
                </span>
              </label>
            )
          })}
        </fieldset>
      )}
    </section>
  )
}
