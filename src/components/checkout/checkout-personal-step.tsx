import { CheckoutField } from "@/components/checkout/checkout-field"
import { formatCpf, formatPhone, isValidCpf, isValidPhone } from "@/lib/formats"

export function CheckoutPersonalStep() {
  return (
    <section className="grid gap-4 rounded-2xl border border-border bg-card p-6 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <h2 className="text-xl">Seus dados</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Precisamos dessas informações para identificar o pedido e a entrega.
        </p>
      </div>
      <CheckoutField name="customerName" label="Nome completo" />
      <CheckoutField
        name="customerEmail"
        label="E-mail"
        type="email"
        inputMode="email"
        options={{
          pattern: { value: /^\S+@\S+\.\S+$/, message: "E-mail inválido." },
        }}
      />
      <CheckoutField
        name="customerCpf"
        label="CPF"
        inputMode="numeric"
        formatter={formatCpf}
        options={{
          validate: (value) =>
            isValidCpf(String(value)) || "Informe um CPF válido.",
        }}
      />
      <CheckoutField
        name="customerPhone"
        label="Telefone"
        inputMode="tel"
        formatter={formatPhone}
        options={{
          validate: (value) =>
            isValidPhone(String(value)) || "Informe um telefone válido.",
        }}
      />
    </section>
  )
}
