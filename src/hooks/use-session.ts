"use client"

import { useQuery } from "@tanstack/react-query"
import { getCurrentUser } from "@/services/users"
import type { CurrentUser } from "@/types/auth"

export const sessionQueryKey = ["current-user"] as const

export function useSession() {
  return useQuery<CurrentUser | null>({
    queryKey: sessionQueryKey,
    queryFn: () => getCurrentUser().catch(() => null),
  })
}
