import { apiRequest } from "@/lib/api"
import type { CurrentUser } from "@/types/auth"

export function getCurrentUser() {
  return apiRequest<CurrentUser>({ method: "GET", url: "/v1/users/me" })
}
