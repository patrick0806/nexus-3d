import type { CheckoutStep } from "@/types/checkout"

const steps = ["Seus dados", "Entrega", "Pagamento"]

export function CheckoutStepper({
  currentStep,
}: {
  currentStep: CheckoutStep
}) {
  return (
    <nav aria-label="Etapas do checkout" className="grid grid-cols-3 gap-2">
      {steps.map((label, index) => {
        const active = index === currentStep
        const complete = index < currentStep
        return (
          <div key={label} className="grid gap-2">
            <div
              className={`h-1 rounded-full ${active || complete ? "bg-primary" : "bg-border"}`}
            />
            <span
              className={`text-xs ${active ? "font-bold text-primary" : "text-muted-foreground"}`}
            >
              {index + 1}. {label}
            </span>
          </div>
        )
      })}
    </nav>
  )
}
