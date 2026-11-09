import type { AdminUser } from "@/types/admin"
import { adminCreate, adminDelete, adminList, adminUpdate } from "./shared"

export type AdminListParams = {
  page?: number
  pageSize?: number
  name?: string
  isActive?: boolean
}

export function listAdministrators(params: AdminListParams = {}) {
  return adminList<AdminUser>("/v1/admins", {
    page: 1,
    pageSize: 10,
    ...params,
  })
}

export function inviteAdministrator(data: { name: string; email: string }) {
  return adminCreate<AdminUser>("/v1/admins", data)
}

export function resetAdministratorMfa(id: string) {
  return adminCreate<{ id: string; mfaReset: true }>(
    `/v1/admins/${id}/mfa/reset`,
    undefined
  )
}

export function deactivateAdministrator(id: string) {
  return adminUpdate<Pick<AdminUser, "id" | "isActive">>(
    `/v1/admins/${id}/deactivate`,
    undefined
  )
}

export function deleteAdministrator(id: string) {
  return adminDelete(`/v1/admins/${id}`)
}
