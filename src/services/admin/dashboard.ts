import {
  getAdminMetricsOrder,
  listAdminMetricsOrders,
} from "@/services/admin/metrics"
import { listAdminOrders } from "@/services/admin/orders"
import type { AdminMetricsOrder, AdminOrder } from "@/types/admin"

export type DashboardData = {
  recentOrders: AdminOrder[]
  metricsOrders: AdminMetricsOrder[]
}

export async function getAdminDashboardData(): Promise<DashboardData> {
  const [recentResponse, metricsResponse] = await Promise.all([
    listAdminOrders({ page: 1, pageSize: 5 }),
    listAdminMetricsOrders().then((response) => response.content),
  ])

  const metricsOrders = await Promise.all(
    metricsResponse.map(async (order) => {
      if (order.items?.length || order.orderItems?.length) return order
      const identifier = order.orderNumber ?? order.id
      if (!identifier) return order
      try {
        return await getAdminMetricsOrder(identifier)
      } catch {
        return order
      }
    })
  )

  return {
    recentOrders: [...recentResponse.content]
      .sort((a, b) => (b.createdAt ?? "").localeCompare(a.createdAt ?? ""))
      .slice(0, 5),
    metricsOrders,
  }
}
