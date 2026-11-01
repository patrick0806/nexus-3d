import type { AdminUser } from "@/types/admin"
import { adminGet, adminList } from "./shared"

export function listAdminUsers(params: Record<string, unknown> = {}) {
  return adminList<AdminUser>("/v1/users", { page: 1, pageSize: 10, ...params })
}

export function getAdminUser(id: string) {
  return adminGet<AdminUser>(`/v1/users/${id}`)
}
