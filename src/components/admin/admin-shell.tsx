"use client"

import {
  RiBarChart2Line,
  RiBox3Line,
  RiCoupon3Line,
  RiDashboardLine,
  RiLogoutBoxLine,
  RiCloseLine,
  RiMenuLine,
  RiPriceTag3Line,
  RiShoppingBag3Line,
  RiUser3Line,
} from "@remixicon/react"
import { useState } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"

import { apiRequest } from "@/lib/api"

const modules = [
  { href: "/admin", label: "Visão geral", icon: RiDashboardLine },
  { href: "/admin/produtos", label: "Produtos", icon: RiBox3Line },
  { href: "/admin/pedidos", label: "Pedidos", icon: RiShoppingBag3Line },
  { href: "/admin/categorias", label: "Categorias", icon: RiPriceTag3Line },
  { href: "/admin/temas", label: "Temas", icon: RiPriceTag3Line },
  { href: "/admin/cupons", label: "Cupons", icon: RiCoupon3Line },
  { href: "/admin/usuarios", label: "Usuários", icon: RiUser3Line },
  {
    href: "/admin/administradores",
    label: "Administradores",
    icon: RiUser3Line,
  },
  { href: "/admin/metricas", label: "Métricas", icon: RiBarChart2Line },
]

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  async function logout() {
    try {
      await apiRequest({ method: "POST", url: "/v1/auth/sign-out" })
    } finally {
      router.push("/entrar")
    }
  }

  return (
    <div className="min-h-screen bg-background md:flex">
      <aside className="fixed inset-x-0 top-0 z-50 border-b border-border bg-card shadow-md md:inset-y-0 md:left-0 md:right-auto md:flex md:w-64 md:flex-col md:border-r md:border-b-0 md:shadow-none">
        <div className="flex h-16 items-center justify-between border-b border-border px-5">
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-controls="admin-modules"
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? "Fechar menu" : "Abrir menu"}
              onClick={() => setMobileMenuOpen((open) => !open)}
              className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground md:hidden"
            >
              {mobileMenuOpen ? (
                <RiCloseLine className="size-5" aria-hidden="true" />
              ) : (
                <RiMenuLine className="size-5" aria-hidden="true" />
              )}
            </button>
            <Link href="/" className="font-display text-lg tracking-[.16em]">
              GEEKNIZADO
            </Link>
          </div>
          <span className="rounded bg-primary/10 px-2 py-1 text-[9px] font-bold tracking-widest text-primary uppercase">
            Admin
          </span>
        </div>
        <nav
          id="admin-modules"
          aria-label="Módulos administrativos"
          className={`${mobileMenuOpen ? "grid" : "hidden"} gap-1 border-b border-border bg-card p-3 md:grid md:content-start md:gap-2 md:border-b-0`}
        >
          <p className="hidden px-3 pb-1 text-[10px] font-bold tracking-[.2em] text-muted-foreground uppercase md:block">
            Módulos
          </p>
          {modules.map(({ href, label, icon: Icon }) => {
            const active =
              href === "/admin" ? pathname === href : pathname.startsWith(href)
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex shrink-0 items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors ${active ? "bg-primary/10 font-bold text-primary" : "text-muted-foreground hover:bg-secondary hover:text-foreground"}`}
              >
                <Icon className="size-4" />
                {label}
              </Link>
            )
          })}
        </nav>
        <button
          type="button"
          onClick={() => void logout()}
          className={`${mobileMenuOpen ? "flex" : "hidden"} w-full items-center gap-3 border-t border-border px-6 py-4 text-sm text-muted-foreground hover:text-destructive md:mt-auto md:flex md:border-t-0`}
        >
          <RiLogoutBoxLine className="size-4" />
          Sair
        </button>
      </aside>
      <div className="min-w-0 flex-1 pt-16 md:pl-64 md:pt-0">
        <header className="flex h-16 items-center justify-between border-b border-border bg-background/90 px-6 backdrop-blur">
          <div>
            <p className="text-[10px] font-bold tracking-[.2em] text-primary uppercase">
              Geeknizado
            </p>
            <p className="text-sm text-muted-foreground">Operação da loja</p>
          </div>
          <Link
            href="/"
            className="text-xs font-bold text-muted-foreground hover:text-primary"
          >
            Ver loja ↗
          </Link>
        </header>
        <main>{children}</main>
      </div>
    </div>
  )
}
