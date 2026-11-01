"use client"

import Link from "next/link"
import { useSearchParams } from "next/navigation"

import { Footer } from "@/components/structure/footer"
import { Header } from "@/components/structure/header"

export default function CheckoutFailurePage() {
  const params = useSearchParams()
  const message = params.get("message")

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="mx-auto grid min-h-[65vh] max-w-2xl place-items-center px-6 py-16">
        <section className="w-full rounded-3xl border border-destructive/25 bg-card p-8 text-center sm:p-12">
          <div className="mx-auto grid size-20 place-items-center rounded-full bg-destructive/10 text-4xl text-destructive">
            !
          </div>
          <p className="mt-8 text-[10px] font-bold tracking-[.24em] text-destructive uppercase">
            Não foi possível concluir
          </p>
          <h1 className="mt-3 font-display text-4xl">
            Não conseguimos criar seu pedido
          </h1>
          <p className="mx-auto mt-5 max-w-lg text-sm leading-6 text-muted-foreground">
            O pagamento ou a criação do pedido não foi concluído. Seus itens
            continuam disponíveis para uma nova tentativa.
          </p>
          {message && (
            <p className="mt-5 rounded-lg bg-secondary p-3 text-xs text-muted-foreground">
              {message}
            </p>
          )}
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              href="/checkout"
              className="rounded-lg bg-primary px-5 py-3 text-sm font-bold text-primary-foreground"
            >
              Tentar novamente
            </Link>
            <Link
              href="/carrinho"
              className="rounded-lg border border-border px-5 py-3 text-sm font-bold text-muted-foreground hover:border-primary hover:text-primary"
            >
              Voltar ao carrinho
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}
