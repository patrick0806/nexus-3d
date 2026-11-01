import Link from "next/link"

import { formatMoney } from "@/lib/pricing"
import { orderStatusLabel } from "@/lib/order-labels"
import type { AdminOrder } from "@/types/admin"

export function AdminRecentOrders({ orders }: { orders: AdminOrder[] }) {
  if (!orders.length) {
    return (
      <p className="mt-5 rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
        Nenhum pedido encontrado.
      </p>
    )
  }

  return (
    <div className="mt-5 grid gap-3">
      {orders.map((order) => (
        <Link
          key={order.id}
          href={`/admin/pedidos/${order.orderNumber}`}
          className="flex flex-col gap-3 rounded-xl border border-border/70 p-4 transition-colors hover:border-primary/50 sm:flex-row sm:items-center sm:justify-between"
        >
          <div>
            <p className="font-display text-lg">#{order.orderNumber}</p>
            <p className="mt-1 text-xs text-muted-foreground">
              {order.user?.name ?? order.customerName ?? "Usuário"} ·{" "}
              {order.user?.email ??
                order.customerEmail ??
                "E-mail não informado"}
            </p>
          </div>
          <div className="flex items-center gap-5">
            <span className="text-xs font-bold text-primary">
              {orderStatusLabel(order.status)}
            </span>
            <strong>{formatMoney(order.total ?? order.totalAmount)}</strong>
          </div>
        </Link>
      ))}
    </div>
  )
}
