import type { AdminMetricsOrder } from "@/types/admin"

export type SalesMetrics = {
  total: number
  orderCount: number
  averageOrder: number
  topProduct: { name: string; quantity: number } | null
  days: Array<{
    label: string
    fullLabel: string
    value: number
    orders: number
  }>
}

function isPaid(order: AdminMetricsOrder) {
  return [order.status, order.paymentStatus]
    .filter(Boolean)
    .map((status) => status!.toUpperCase())
    .some((status) =>
      ["PAID", "COMPLETED", "PAYMENT_APPROVED", "APPROVED"].includes(status)
    )
}

function items(order: AdminMetricsOrder) {
  return order.items?.length ? order.items : (order.orderItems ?? [])
}

function itemName(item: {
  name?: string
  productName?: string
  productNameSnapshot?: string
}) {
  return item.productName ?? item.productNameSnapshot ?? item.name
}

export function buildSalesMetrics(
  orders: AdminMetricsOrder[],
  now = new Date()
): SalesMetrics {
  const start = new Date(now)
  start.setHours(0, 0, 0, 0)
  start.setDate(start.getDate() - 6)
  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(start)
    date.setDate(start.getDate() + index)
    return {
      date,
      label: date
        .toLocaleDateString("pt-BR", { weekday: "short" })
        .replace(".", ""),
      fullLabel: date.toLocaleDateString("pt-BR", {
        day: "2-digit",
        month: "short",
      }),
      value: 0,
      orders: 0,
    }
  })
  const productTotals = new Map<string, number>()
  let total = 0
  let orderCount = 0

  for (const order of orders) {
    if (!order.createdAt || !isPaid(order)) continue
    const date = new Date(order.createdAt)
    if (date < start || date > now) continue
    const day = days.find(
      (item) => item.date.toDateString() === date.toDateString()
    )
    if (!day) continue
    const value = Number(order.total ?? order.totalAmount ?? 0)
    day.value += value
    day.orders += 1
    total += value
    orderCount += 1
    for (const item of items(order)) {
      const name = itemName(item)
      if (name)
        productTotals.set(
          name,
          (productTotals.get(name) ?? 0) + Number(item.quantity ?? 0)
        )
    }
  }

  const top = [...productTotals.entries()].sort((a, b) => b[1] - a[1])[0]
  return {
    total,
    orderCount,
    averageOrder: orderCount ? total / orderCount : 0,
    topProduct: top ? { name: top[0], quantity: top[1] } : null,
    days: days.map(({ label, fullLabel, value, orders: count }) => ({
      label,
      fullLabel,
      value,
      orders: count,
    })),
  }
}
