import type { Metadata } from "next"
import Link from "next/link"

import { Footer } from "@/components/structure/footer"
import { Header } from "@/components/structure/header"

export const metadata: Metadata = { title: "Pedido criado com sucesso" }

export default async function OrderSuccessPage({
  params,
}: {
  params: Promise<{ orderNumber: string }>
}) {
  const { orderNumber } = await params

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="mx-auto grid min-h-[65vh] max-w-2xl place-items-center px-6 py-16">
        <section className="w-full rounded-3xl border border-primary/25 bg-card p-8 text-center sm:p-12">
          <div className="mx-auto grid size-16 place-items-center rounded-full bg-primary/15 text-3xl text-primary">
            ✓
          </div>
          <p className="mt-7 text-[10px] font-bold tracking-[.24em] text-primary uppercase">
            Pedido confirmado
          </p>
          <h1 className="mt-3 font-display text-4xl">
            Pedido criado com sucesso
          </h1>
          <p className="mx-auto mt-4 max-w-lg text-sm leading-6 text-muted-foreground">
            Recebemos seu pedido e vamos atualizar o status do pagamento por
            aqui.
          </p>
          <div className="mt-7 rounded-xl bg-secondary/60 px-5 py-4">
            <p className="text-xs font-bold tracking-widest text-muted-foreground uppercase">
              Número do pedido
            </p>
            <p className="mt-2 font-display text-2xl text-primary">
              #{orderNumber}
            </p>
          </div>
          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              href={`/pedido/${orderNumber}`}
              className="rounded-lg bg-primary px-5 py-3 text-sm font-bold text-primary-foreground"
            >
              Acompanhar pedido
            </Link>
            <Link
              href="/produtos"
              className="rounded-lg border border-border px-5 py-3 text-sm font-bold text-muted-foreground hover:border-primary hover:text-primary"
            >
              Continuar comprando
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}
