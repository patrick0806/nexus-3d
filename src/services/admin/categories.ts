import type { AdminCategory } from "@/types/admin"
import axios from "axios"
import { adminCreate, adminDelete, adminList, adminUpdate } from "./shared"

type UploadTicket = { uploadUrl: string; fileUrl: string; key: string }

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

export async function uploadAdminCategoryImage(id: string, file: File) {
  const ticket = await adminCreate<UploadTicket>(
    `/v1/categories/${id}/generate-image-url`,
    { contentType: file.type }
  )
  await axios.put(ticket.uploadUrl, file, {
    headers: { "Content-Type": file.type },
    timeout: 30_000,
  })
  return ticket
}
