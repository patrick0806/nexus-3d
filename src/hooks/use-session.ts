"use client"

import { useQuery } from "@tanstack/react-query"
import { apiRequest } from "@/lib/api"
import type { CurrentUser } from "@/types/auth"

export const sessionQueryKey = ["current-user"] as const

export function useSession() {
    return useQuery<CurrentUser | null>({
        queryKey: sessionQueryKey,
        queryFn: () =>
            apiRequest<CurrentUser>({ method: "GET", url: "/v1/users/me" }).catch(
                () => null
            ),
    })
}
