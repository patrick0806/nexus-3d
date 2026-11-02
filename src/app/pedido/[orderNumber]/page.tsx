"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useParams } from "next/navigation"

import { PaymentStatusPanel } from "@/components/account/payment-status-panel"
import { Footer } from "@/components/structure/footer"
import { Header } from "@/components/structure/header"
import { apiRequest } from "@/lib/api"
import { formatMoney } from "@/lib/pricing"
import type { Order } from "@/types/order"

export default function OrderTrackingPage() {
  const { orderNumber } = useParams<{ orderNumber: string }>()
  const [order, setOrder] = useState<Order | null>(null)
  const [error, setError] = useState("")

  useEffect(() => {
    let active = true
    const load = () =>
      apiRequest<Order>({ method: "GET", url: `/v1/orders/${orderNumber}` })
        .then((data) => active && setOrder(data))
        .catch(
          () => active && setError("Não foi possível consultar este pedido.")
        )

    void load()
    const timer = window.setInterval(load, 15_000)
    return () => {
      active = false
      window.clearInterval(timer)
    }
  }, [orderNumber])

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="mx-auto max-w-3xl px-6 py-14">
        {error ? (
          <div className="rounded-2xl border border-destructive/30 bg-destructive/10 p-8 text-center">
            <h1 className="text-3xl">Pedido indisponível</h1>
            <p className="mt-3 text-sm text-destructive">{error}</p>
            <Link
              href="/conta"
              className="mt-6 inline-flex text-sm font-bold text-primary"
            >
              Ver minha conta
            </Link>
          </div>
        ) : order ? (
          <>
            <Link
              href="/conta"
              className="text-xs font-bold tracking-widest text-muted-foreground uppercase hover:text-primary"
            >
              ← Minha conta
            </Link>
            <p className="mt-7 text-[10px] font-bold tracking-[.22em] text-primary uppercase">
              Acompanhamento do pedido
            </p>
            <h1 className="mt-2 text-4xl">#{order.orderNumber}</h1>
            <p className="mt-3 text-sm text-muted-foreground">
              {new Date(order.createdAt).toLocaleDateString("pt-BR")}
            </p>
            <PaymentStatusPanel
              status={order.status}
              paymentStatus={order.paymentStatus}
              pix={order.payment?.pix ?? order.paymentAction?.pix}
              boleto={order.payment?.boleto ?? order.paymentAction?.boleto}
            />
            <div className="mt-6 flex justify-between rounded-2xl border border-border bg-card p-6 text-lg">
              <span>Total</span>
              <strong>{formatMoney(order.total ?? order.totalAmount)}</strong>
            </div>
            <div className="mt-6 flex flex-wrap gap-4">
              <Link
                href={`/conta/pedidos/${order.orderNumber}`}
                className="text-sm font-bold text-primary"
              >
                Ver detalhes completos
              </Link>
              <Link
                href="/produtos"
                className="text-sm font-bold text-muted-foreground"
              >
                Continuar comprando
              </Link>
            </div>
          </>
        ) : (
          <p className="py-16 text-center text-sm text-muted-foreground">
            Consultando pedido…
          </p>
        )}
      </main>
      <Footer />
    </div>
  )
}
