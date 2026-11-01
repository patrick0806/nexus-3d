import Link from "next/link"

import { formatMoney } from "@/lib/pricing"
import { orderStatusLabel } from "@/lib/order-labels"
import type { AccountOrder } from "@/lib/order"

export function AccountOrders({ orders }: { orders: AccountOrder[] }) {
  return (
    <section className="mt-10">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-bold tracking-widest text-primary uppercase">
            Histórico
          </p>
          <h2 className="mt-1 text-2xl">Seus pedidos</h2>
        </div>
        <span className="text-xs text-muted-foreground">
          {orders.length} pedido(s)
        </span>
      </div>
      {orders.length ? (
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {orders.map((order) => (
            <Link
              key={order.orderNumber}
              href={`/conta/pedidos/${order.orderNumber}`}
              className="rounded-2xl border border-border bg-card p-5 transition-colors hover:border-primary/50"
            >
              <div className="flex justify-between gap-4">
                <div>
                  <p className="font-display text-lg">#{order.orderNumber}</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {new Date(order.createdAt).toLocaleDateString("pt-BR")}
                  </p>
                </div>
                <span className="text-xs font-bold text-primary">
                  {orderStatusLabel(order.status)}
                </span>
              </div>
              <div className="mt-5 flex items-end justify-between">
                <p className="text-sm text-muted-foreground">
                  {order.items.length} produto(s)
                </p>
                <strong className="font-display text-lg">
                  {formatMoney(order.total)}
                </strong>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="mt-5 grid min-h-64 place-items-center rounded-2xl border border-dashed border-border bg-card/40 p-8 text-center">
          <div>
            <p className="font-display text-2xl">Você ainda não tem pedidos</p>
            <p className="mt-3 max-w-md text-sm leading-6 text-muted-foreground">
              Quando você concluir uma compra, o código, os produtos, o valor e
              a data aparecerão aqui.
            </p>
            <Link
              href="/produtos"
              className="mt-6 inline-flex rounded-lg bg-primary px-5 py-3 text-sm font-bold text-primary-foreground"
            >
              Explorar produtos
            </Link>
          </div>
        </div>
      )}
    </section>
  )
}
