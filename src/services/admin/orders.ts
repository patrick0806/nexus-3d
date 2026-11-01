import type { AdminOrder } from "@/types/admin"
import { adminCreate, adminGet, adminList, adminUpdate } from "./shared"

export function listAdminOrders(
  params: Record<string, unknown> = { page: 1, pageSize: 10 }
) {
  return adminList<AdminOrder>("/v1/orders", params)
}

export function getAdminOrder(id: string) {
  return adminGet<AdminOrder>(`/v1/orders/${id}`)
}

export function updateAdminOrderStatus(id: string, status: string) {
  return adminUpdate<AdminOrder>(`/v1/orders/${id}/status`, { status })
}

export function updateAdminOrderAddress(
  id: string,
  address: Record<string, unknown>
) {
  return adminUpdate<AdminOrder>(`/v1/orders/${id}/address`, address)
}

export function lookupAdminCep(zipCode: string) {
  return adminGet<{
    street?: string
    neighborhood?: string
    city?: string
    state?: string
  }>(`/v1/cep/${zipCode.replace(/\D/g, "")}`)
}

export function createAdminShipping(orderNumber: string) {
  return adminCreate<AdminOrder>(`/v1/shipping/${orderNumber}/cart`, undefined)
}

export function syncAdminShipping(orderNumber: string) {
  return adminCreate<AdminOrder>(`/v1/shipping/${orderNumber}/sync`, undefined)
}
