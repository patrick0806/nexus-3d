"use client"

import { useEffect, useState } from "react"
import Link from "next/link"

import { EmailVerificationCard } from "@/components/auth/email-verification-card"
import { Footer } from "@/components/structure/footer"
import { Header } from "@/components/structure/header"
import { apiRequest } from "@/lib/api"
import { isAdmin, isEmailVerified } from "@/lib/session"
import { readOrderHistory } from "@/lib/order"
import { useQueryClient } from "@tanstack/react-query"
import { CurrentUser } from "@/types/auth"
import { AccountOrder } from "@/lib/order"
import { Order } from "@/types/order"
import { sessionQueryKey } from "@/hooks/use-session"
import { AccountProfileForm } from "@/components/account/account-profile-form"
import { AccountOrders } from "@/components/account/account-orders"

export default function AccountPage() {
  const [ready, setReady] = useState(false)
  const [user, setUser] = useState<CurrentUser | null>(null)
  const [orders, setOrders] = useState<AccountOrder[]>([])
  const queryClient = useQueryClient()

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void (async () => {
        try {
          const currentUser = await apiRequest<CurrentUser>({
            method: "GET",
            url: "/v1/users/me",
          })
          setUser(currentUser)
          queryClient.setQueryData(sessionQueryKey, currentUser)
        } catch {
          window.location.assign(`${window.location.origin}/login`)
          return
        }
        const localOrders = readOrderHistory()
        try {
          const response = await apiRequest<{ content?: Order[] }>({
            method: "GET",
            url: "/v1/orders?page=1&pageSize=100",
          })
          const serverOrders = await Promise.all(
            (response.content ?? []).map(async (order) => {
              if (order.items?.length) return order
              try {
                return await apiRequest<Order>({
                  method: "GET",
                  url: `/v1/orders/${order.orderNumber}`,
                })
              } catch {
                return order
              }
            })
          )
          setOrders(
            serverOrders.map((order) => ({
              orderNumber: order.orderNumber,
              createdAt: order.createdAt,
              status: order.status,
              total: Number(
                (order as Order & { totalAmount?: string }).total ??
                  (order as Order & { totalAmount?: string }).totalAmount ??
                  0
              ),
              items: (order.items ?? []).map((orderItem) => ({
                name:
                  orderItem.productName ??
                  (
                    orderItem as Order["items"][number] & {
                      productNameSnapshot?: string
                    }
                  ).productNameSnapshot ??
                  "Produto",
                quantity: orderItem.quantity,
                unitPrice: Number(
                  orderItem.unitPrice ??
                    (orderItem as Order["items"][number] & { total?: string })
                      .total ??
                    0
                ),
              })),
            }))
          )
        } catch {
          setOrders(localOrders)
        }
        setReady(true)
      })()
    }, 0)
    return () => window.clearTimeout(timer)
  }, [queryClient])

  async function logout() {
    try {
      await apiRequest({ method: "POST", url: "/v1/auth/sign-out" })
    } finally {
      queryClient.setQueryData(sessionQueryKey, null)
      window.location.assign(`${window.location.origin}/`)
    }
  }

  if (!ready || !user)
    return (
      <main className="grid min-h-screen place-items-center bg-background text-sm text-muted-foreground">
        Carregando sua conta…
      </main>
    )

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="mx-auto max-w-7xl px-6 py-14">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-[10px] font-bold tracking-[.22em] text-primary uppercase">
              Área do usuário
            </p>
            <h1 className="mt-2 text-4xl">Sua conta</h1>
            <p className="mt-3 text-sm text-muted-foreground">
              Acompanhe suas compras e gerencie seus dados.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/conta/senha"
              className="rounded-lg border border-border px-4 py-2 text-xs font-bold text-muted-foreground hover:border-primary hover:text-primary"
            >
              Editar senha
            </Link>
            {isAdmin(user) && (
              <Link
                href="/admin"
                className="rounded-lg bg-primary px-4 py-2 text-xs font-bold text-primary-foreground hover:opacity-90"
              >
                Painel admin
              </Link>
            )}
            <button
              type="button"
              onClick={logout}
              className="rounded-lg border border-border px-4 py-2 text-xs font-bold text-muted-foreground hover:border-destructive hover:text-destructive"
            >
              Sair
            </button>
          </div>
        </div>
        {!isEmailVerified(user) && <EmailVerificationCard user={user} />}
        <AccountProfileForm user={user} />
        <AccountOrders orders={orders} />
      </main>
      <Footer />
    </div>
  )
}
