"use client"

import Link from "next/link"
import { useEffect, useState } from "react"

import { AdminMetricsChart } from "@/components/admin/admin-metrics-chart"
import { AdminRecentOrders } from "@/components/admin/admin-recent-orders"
import {
  AdminErrorState,
  AdminLoadingState,
  AdminPageHeader,
} from "@/components/admin/admin-states"
import { formatMoney } from "@/lib/pricing"
import { buildSalesMetrics, type SalesMetrics } from "@/lib/admin-metrics"
import { getAdminDashboardData } from "@/services/admin/dashboard"
import type { AdminOrder } from "@/types/admin"

type LoadState = "loading" | "ready" | "error"

export function AdminDashboard() {
  const [status, setStatus] = useState<LoadState>("loading")
  const [orders, setOrders] = useState<AdminOrder[]>([])
  const [metrics, setMetrics] = useState<SalesMetrics | null>(null)

  useEffect(() => {
    let active = true
    void getAdminDashboardData()
      .then((data) => {
        if (!active) return
        setOrders(data.recentOrders)
        setMetrics(buildSalesMetrics(data.metricsOrders))
        setStatus("ready")
      })
      .catch(() => {
        if (active) setStatus("error")
      })
    return () => {
      active = false
    }
  }, [])

  return (
    <main className="mx-auto max-w-7xl px-6 py-12">
      <AdminPageHeader
        eyebrow="Visão geral"
        title="Painel administrativo"
        description="Gerencie o catálogo e acompanhe os pedidos da Geeknizado."
      />
      <div className="mt-10 grid gap-5 sm:grid-cols-2">
        <DashboardLink
          href="/admin/produtos"
          title="Produtos"
          description="Crie, edite e organize o catálogo."
        />
        <DashboardLink
          href="/admin/pedidos"
          title="Pedidos"
          description="Consulte clientes, valores e status."
        />
      </div>
      {status === "loading" && (
        <AdminLoadingState label="Carregando dados do painel…" />
      )}
      {status === "error" && (
        <AdminErrorState label="Não foi possível carregar os dados do painel." />
      )}
      {status === "ready" && metrics && (
        <>
          <section className="mt-6 grid gap-5 sm:grid-cols-3">
            <MetricCard
              label="Vendas nos últimos 7 dias"
              value={formatMoney(metrics.total)}
            />
            <MetricCard
              label="Pedidos pagos"
              value={String(metrics.orderCount)}
            />
            <MetricCard
              label="Ticket médio"
              value={formatMoney(metrics.averageOrder)}
            />
          </section>
          <section className="mt-6 rounded-2xl border border-border bg-card p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-bold tracking-widest text-primary uppercase">
                  Receita
                </p>
                <h2 className="mt-1 text-2xl">Vendas por dia</h2>
              </div>
              <span className="text-xs text-muted-foreground">
                Últimos 7 dias
              </span>
            </div>
            <div className="mt-5">
              <AdminMetricsChart metrics={metrics} />
            </div>
          </section>
          <section className="mt-10 rounded-2xl border border-border bg-card p-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-bold tracking-widest text-primary uppercase">
                  Pedidos recentes
                </p>
                <h2 className="mt-1 text-2xl">Últimos cinco pedidos</h2>
              </div>
              <Link
                href="/admin/pedidos"
                className="text-xs font-bold text-primary hover:underline"
              >
                Ver todos →
              </Link>
            </div>
            <AdminRecentOrders orders={orders} />
          </section>
        </>
      )}
    </main>
  )
}

function DashboardLink({
  href,
  title,
  description,
}: {
  href: string
  title: string
  description: string
}) {
  return (
    <Link
      href={href}
      className="group rounded-2xl border border-border bg-card p-6 transition-colors hover:border-primary/50"
    >
      <div className="grid size-12 place-items-center rounded-xl bg-primary/10 text-2xl text-primary">
        ◇
      </div>
      <h2 className="mt-5 text-2xl">{title}</h2>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">
        {description}
      </p>
      <span className="mt-6 inline-block text-xs font-bold text-primary group-hover:underline">
        Abrir módulo →
      </span>
    </Link>
  )
}

function MetricCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <p className="text-xs text-muted-foreground">{label}</p>
      <strong className="mt-3 block text-2xl text-primary">{value}</strong>
    </div>
  )
}
