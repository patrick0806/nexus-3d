import axios from "axios"

import type { AdminTheme } from "@/types/admin"
import { adminCreate, adminDelete, adminList, adminUpdate } from "./shared"

type UploadTicket = { uploadUrl: string; fileUrl: string; key: string }

export function listAdminThemes(page = 1) {
  return adminList<AdminTheme>("/v1/themes", { page, pageSize: 100 })
}

export function createAdminTheme(data: { name: string; isActive?: boolean }) {
  return adminCreate<AdminTheme>("/v1/themes", data)
}

export function updateAdminTheme(id: string, data: Record<string, unknown>) {
  return adminUpdate<AdminTheme>(`/v1/themes/${id}`, data)
}

export function deleteAdminTheme(id: string) {
  return adminDelete(`/v1/themes/${id}`)
}

export async function uploadAdminThemeImage(id: string, file: File) {
  const ticket = await adminCreate<UploadTicket>(
    `/v1/themes/${id}/generate-image-url`,
    { contentType: file.type }
  )
  await axios.put(ticket.uploadUrl, file, {
    headers: { "Content-Type": file.type },
    timeout: 30_000,
  })
  return ticket
}
