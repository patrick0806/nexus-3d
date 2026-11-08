"use client"

import {
  RiBarChart2Line,
  RiBox3Line,
  RiCoupon3Line,
  RiDashboardLine,
  RiLogoutBoxLine,
  RiPriceTag3Line,
  RiShoppingBag3Line,
  RiUser3Line,
} from "@remixicon/react"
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

  async function logout() {
    try {
      await apiRequest({ method: "POST", url: "/v1/auth/sign-out" })
    } finally {
      router.push("/entrar")
    }
  }

  return (
    <div className="min-h-screen bg-background md:flex">
      <aside className="border-b border-border bg-card md:fixed md:inset-y-0 md:flex md:w-64 md:flex-col md:border-r md:border-b-0">
        <div className="flex h-16 items-center justify-between border-b border-border px-5">
          <Link href="/" className="font-display text-lg tracking-[.16em]">
            GEEKNIZADO
          </Link>
          <span className="rounded bg-primary/10 px-2 py-1 text-[9px] font-bold tracking-widest text-primary uppercase">
            Admin
          </span>
        </div>
        <nav
          aria-label="Módulos administrativos"
          className="flex gap-1 overflow-x-auto p-3 md:grid md:content-start md:gap-2"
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
          className="hidden items-center gap-3 px-6 py-4 text-sm text-muted-foreground hover:text-destructive md:mt-auto md:flex"
        >
          <RiLogoutBoxLine className="size-4" />
          Sair
        </button>
      </aside>
      <div className="min-w-0 flex-1 md:pl-64">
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
