import { getCurrentUser } from "@/services/users"
import type { CurrentUser } from "@/types/auth"

export function getAdminSession() {
  return getCurrentUser()
}

export function hasAdminRole(user: CurrentUser | null | undefined) {
  const roles = [user?.role, ...(user?.roles ?? [])].map((role) =>
    role?.toUpperCase()
  )
  return roles.includes("ADMIN") || roles.includes("ROLE_ADMIN")
}
