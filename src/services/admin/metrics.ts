import type { AdminMetricsOrder } from "@/types/admin"
import { adminGet, adminList } from "./shared"

export function listAdminMetricsOrders() {
  return adminList<AdminMetricsOrder>("/v1/orders", { page: 1, pageSize: 100 })
}

export function getAdminMetricsOrder(id: string) {
  return adminGet<AdminMetricsOrder>(`/v1/orders/${id}`)
}
