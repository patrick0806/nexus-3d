"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useParams } from "next/navigation"

import { Footer } from "@/components/structure/footer"
import { Header } from "@/components/structure/header"
import { apiRequest } from "@/lib/api"
import type { Order } from "@/types/order"
import { formatMoney } from "@/lib/pricing"
import {
  orderStatusLabel,
  paymentMethodLabel,
  paymentStatusLabel,
  shippingStatusLabel,
} from "@/lib/order-labels"

const money = (value: number | string | undefined) => formatMoney(value)

function addressLine(
  address: Order["shippingAddressSnapshot"] | Order["address"]
) {
  if (!address) return "Endereço não informado"
  return [
    address.street ? `${address.street}, ${address.number ?? "s/n"}` : null,
    address.complement,
    address.neighborhood,
    address.city && address.state
      ? `${address.city}/${address.state}`
      : (address.city ?? address.state),
    address.zipCode ? `CEP: ${address.zipCode}` : null,
  ]
    .filter(Boolean)
    .join(" · ")
}

export default function AccountOrderDetailPage() {
  const { orderNumber } = useParams<{ orderNumber: string }>()
  const [order, setOrder] = useState<Order | null>(null)
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
    const timer = window.setTimeout(() => {
      apiRequest<Order>({ method: "GET", url: `/orders/${orderNumber}` })
        .then(setOrder)
        .catch(() => setNotFound(true))
        .finally(() => setLoading(false))
    }, 0)
    return () => window.clearTimeout(timer)
  }, [orderNumber])

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="mx-auto max-w-4xl px-6 py-14">
        <Link
          href="/conta"
          className="text-xs font-bold tracking-widest text-muted-foreground uppercase hover:text-primary"
        >
          ← Minha conta
        </Link>
        {loading ? (
          <div className="grid min-h-64 place-items-center py-16 text-sm text-muted-foreground">
            Carregando pedido…
          </div>
        ) : order ? (
          <>
            <div className="mt-7">
              <p className="text-[10px] font-bold tracking-[.22em] text-primary uppercase">
                Detalhes do pedido
              </p>
              <h1 className="mt-2 text-4xl">#{order.orderNumber}</h1>
              <p className="mt-3 text-sm text-muted-foreground">
                Realizado em{" "}
                {new Date(order.createdAt).toLocaleDateString("pt-BR")} ·{" "}
                {orderStatusLabel(order.status)}
              </p>
            </div>
            <section className="mt-8 grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-border bg-card p-5">
                <p className="text-xs font-bold tracking-wider text-muted-foreground uppercase">
                  Endereço de entrega
                </p>
                <p className="mt-2 font-medium">
                  {order.shippingAddressSnapshot?.recipientName ??
                    order.user?.name ??
                    order.customerName ??
                    "Destinatário não informado"}
                </p>
                <p className="mt-1 text-sm leading-6 text-muted-foreground">
                  {addressLine(order.shippingAddressSnapshot ?? order.address)}
                </p>
              </div>
              <div className="rounded-xl border border-border bg-card p-5">
                <p className="text-xs font-bold tracking-wider text-muted-foreground uppercase">
                  Pagamento
                </p>
                <p className="mt-2 font-medium">
                  {paymentMethodLabel(
                    order.payment?.method ?? order.paymentMethod
                  )}
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Status:{" "}
                  {paymentStatusLabel(
                    order.payment?.status ?? order.paymentStatus
                  )}
                </p>
              </div>
            </section>
            {order.asaasPaymentUrl && (
              <a
                href={order.asaasPaymentUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-6 inline-flex rounded-lg bg-primary px-4 py-3 text-sm font-bold text-primary-foreground"
              >
                Abrir pagamento
              </a>
            )}
            {(order.shippingMethod ||
              order.melhorEnvioStatus ||
              order.trackingCode) && (
                <section className="mt-6 rounded-xl border border-border bg-card p-5">
                  <p className="text-xs font-bold tracking-wider text-muted-foreground uppercase">
                    Entrega
                  </p>
                  <div className="mt-3 grid gap-3 text-sm sm:grid-cols-3">
                    <div>
                      <span className="text-muted-foreground">Frete</span>
                      <p className="mt-1 font-medium">
                        {order.shippingMethod ?? "Não informado"}
                      </p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Status</span>
                      <p className="mt-1 font-medium">
                        {shippingStatusLabel(order.melhorEnvioStatus)}
                      </p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Rastreio</span>
                      <p className="mt-1 font-medium">
                        {order.trackingCode ?? "Ainda não disponível"}
                      </p>
                    </div>
                  </div>
                </section>
              )}
            <section className="mt-8 grid gap-3">
              {(order.items ?? []).map((item) => {
                const itemData = item as typeof item & {
                  productNameSnapshot?: string
                  variantNameSnapshot?: string
                  skuSnapshot?: string
                  total?: number | string
                }
                return (
                  <div
                    key={item.id ?? `${item.productId}-${item.variantId}`}
                    className="flex justify-between rounded-xl border border-border bg-card p-5"
                  >
                    <span>
                      <span className="block">
                        {item.quantity}×{" "}
                        {item.productName ??
                          itemData.productNameSnapshot ??
                          "Produto"}
                      </span>
                      <small className="mt-1 block text-xs text-muted-foreground">
                        {itemData.variantNameSnapshot
                          ? `${itemData.variantNameSnapshot} · `
                          : ""}
                        SKU:{" "}
                        {itemData.skuSnapshot ??
                          item.productSku ??
                          "Não informado"}
                      </small>
                    </span>
                    <strong>{money(item.totalPrice ?? itemData.total)}</strong>
                  </div>
                )
              })}
              <div className="flex justify-between border-t border-border pt-5 text-lg">
                <span>Total</span>
                <strong className="font-display">
                  {money(order.totalAmount ?? order.total)}
                </strong>
              </div>
              <div className="flex justify-between border-t border-border/60 pt-4 text-sm">
                <span className="text-muted-foreground">Cupom</span>
                <span className="text-right">
                  {order.couponCode ? (
                    <>
                      <strong className="block">{order.couponCode}</strong>
                      <small className="text-xs text-success">
                        Desconto de{" "}
                        {money(
                          order.couponDiscountAmount ?? order.discountAmount
                        )}
                      </small>
                    </>
                  ) : (
                    "Não utilizado"
                  )}
                </span>
              </div>
            </section>
          </>
        ) : (
          <div className="grid min-h-64 place-items-center py-16 text-center">
            <div>
              <h1 className="text-3xl">
                {notFound
                  ? "Pedido não encontrado"
                  : "Não foi possível carregar o pedido"}
              </h1>
              <p className="mt-3 text-sm text-muted-foreground">
                Confira o código do pedido ou tente novamente.
              </p>
              <Link
                href="/conta"
                className="mt-6 inline-flex text-sm font-bold text-primary"
              >
                Voltar para minha conta
              </Link>
            </div>
          </div>
        )}
      </main>
      <Footer />
    </div>
  )
}
