import Link from "next/link"

import { CheckoutHeader } from "@/components/checkout/checkout-header"
import { CheckoutFooter } from "@/components/checkout/checkout-footer"
import { CheckoutForm } from "@/components/checkout/checkout-form"

export const metadata = { title: "Checkout" }

export default function CheckoutPage() {
  return (
    <div className="min-h-screen bg-background">
      <CheckoutHeader />
      <main className="mx-auto max-w-7xl px-6 py-14">
        <Link
          href="/carrinho"
          className="text-xs font-bold tracking-widest text-muted-foreground uppercase hover:text-primary"
        >
          ← Carrinho
        </Link>
        <p className="mt-7 text-[10px] font-bold tracking-[.22em] text-primary uppercase">
          Finalizar compra
        </p>
        <h1 className="mt-2 text-4xl">Seu próximo pedido</h1>
        <p className="mt-3 text-sm text-muted-foreground">
          Preencha os dados para calcular o frete e iniciar o pagamento.
        </p>
        <div className="mt-10">
          <CheckoutForm />
        </div>
      </main>
      <CheckoutFooter />
    </div>
  )
}
