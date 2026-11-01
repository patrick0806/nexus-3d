"use client"

import Link from "next/link"

import { useSession } from "@/hooks/use-session"
import { hasAdminRole } from "@/services/admin/session"

export function AdminGuard({ children }: { children: React.ReactNode }) {
  const { data: user, isLoading } = useSession()

  if (isLoading) {
    return (
      <div
        className="grid min-h-[60vh] place-items-center text-sm text-muted-foreground"
        aria-busy="true"
      >
        Validando acesso administrativo…
      </div>
    )
  }

  if (!user || !hasAdminRole(user)) {
    return (
      <main className="grid min-h-[60vh] place-items-center px-6 text-center">
        <div>
          <p className="text-xs font-bold tracking-widest text-primary uppercase">
            Área restrita
          </p>
          <h1 className="mt-2 text-3xl">Acesso não autorizado</h1>
          <p className="mt-3 max-w-md text-sm leading-6 text-muted-foreground">
            Entre com uma conta administrativa para acessar esta área.
          </p>
          <Link
            href="/entrar?next=/admin"
            className="mt-6 inline-flex rounded-lg bg-primary px-5 py-3 text-sm font-bold text-primary-foreground"
          >
            Entrar com outra conta
          </Link>
        </div>
      </main>
    )
  }

  return children
}
