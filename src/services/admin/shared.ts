import { apiRequest } from "@/lib/api"
import type { PaginatedResponse } from "@/types/page"

export function adminList<T>(
  url: string,
  params: Record<string, unknown> = {}
) {
  return apiRequest<PaginatedResponse<T>>({
    method: "GET",
    url: `${url}`,
    params,
  })
}

export function adminGet<T>(url: string) {
  return apiRequest<T>({ method: "GET", url: `${url}` })
}

export function adminCreate<T>(url: string, data: unknown) {
  return apiRequest<T>({ method: "POST", url: `${url}`, data })
}

export function adminUpdate<T>(url: string, data: unknown) {
  return apiRequest<T>({ method: "PATCH", url: `${url}`, data })
}

export function adminDelete(url: string) {
  return apiRequest<void>({ method: "DELETE", url: `${url}` })
}
