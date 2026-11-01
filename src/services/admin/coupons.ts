import type { AdminCoupon } from "@/types/admin"
import { adminCreate, adminDelete, adminList, adminUpdate } from "./shared"

export function listAdminCoupons(page = 1) {
  return adminList<AdminCoupon>("/v1/coupons", { page, pageSize: 10 })
}

export function createAdminCoupon(data: Record<string, unknown>) {
  return adminCreate<AdminCoupon>("/v1/coupons", data)
}

export function updateAdminCoupon(id: string, data: Record<string, unknown>) {
  return adminUpdate<AdminCoupon>(`/v1/coupons/${id}`, data)
}

export function deleteAdminCoupon(id: string) {
  return adminDelete(`/v1/coupons/${id}`)
}
