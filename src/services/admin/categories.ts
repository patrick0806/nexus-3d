import type { AdminCategory } from "@/types/admin"
import { adminCreate, adminDelete, adminList, adminUpdate } from "./shared"

export function listAdminCategories(page = 1) {
  return adminList<AdminCategory>("/v1/categories", { page, pageSize: 10 })
}

export function createAdminCategory(data: {
  name: string
  isActive?: boolean
}) {
  return adminCreate<AdminCategory>("/v1/categories", data)
}

export function updateAdminCategory(id: string, data: Record<string, unknown>) {
  return adminUpdate<AdminCategory>(`/v1/categories/${id}`, data)
}

export function deleteAdminCategory(id: string) {
  return adminDelete(`/v1/categories/${id}`)
}
