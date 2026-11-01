import { apiRequest } from "@/lib/api"
import type { PaginatedResponse } from "@/types/page"
import type { Theme } from "@/types/product"

export function listThemes() {
  return apiRequest<PaginatedResponse<Theme>>({
    method: "GET",
    url: "v1/themes",
    params: { page: 1, pageSize: 100 },
  })
}
