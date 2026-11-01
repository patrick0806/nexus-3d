"use client"

import { useEffect, useState } from "react"
import { AdminMetricsChart } from "@/components/admin/admin-metrics-chart"
import {
  AdminErrorState,
  AdminLoadingState,
} from "@/components/admin/admin-states"
import { getAdminDashboardData } from "@/services/admin/dashboard"
import { buildSalesMetrics, type SalesMetrics } from "@/lib/admin-metrics"
import { formatMoney } from "@/lib/pricing"
export function AdminMetricsPageContent() {
  const [metrics, setMetrics] = useState<SalesMetrics | null>(null)
  const [state, setState] = useState<"loading" | "ready" | "error">("loading")
  useEffect(() => {
    let live = true
    void getAdminDashboardData()
      .then((data) => {
        if (live) {
          setMetrics(buildSalesMetrics(data.metricsOrders))
          setState("ready")
        }
      })
      .catch(() => live && setState("error"))
    return () => {
      live = false
    }
  }, [])
  if (state === "loading")
    return <AdminLoadingState label="Carregando métricas…" />
  if (state === "error" || !metrics)
    return <AdminErrorState label="Não foi possível carregar as métricas." />
  return (
    <div className="mt-8 grid gap-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <Metric
          label="Vendas nos últimos 7 dias"
          value={formatMoney(metrics.total)}
        />
        <Metric label="Pedidos pagos" value={String(metrics.orderCount)} />
        <Metric
          label="Ticket médio"
          value={formatMoney(metrics.averageOrder)}
        />
      </div>
      <section className="rounded-2xl border bg-card p-6">
        <div className="flex justify-between">
          <div>
            <p className="text-xs font-bold tracking-widest text-primary uppercase">
              Receita
            </p>
            <h2 className="mt-1 text-2xl">Vendas por dia</h2>
          </div>
          <span className="text-xs text-muted-foreground">Últimos 7 dias</span>
        </div>
        <div className="mt-5">
          <AdminMetricsChart metrics={metrics} />
        </div>
      </section>
      <section className="rounded-2xl border bg-card p-6">
        <p className="text-xs font-bold tracking-widest text-primary uppercase">
          Produto mais vendido
        </p>
        <p className="mt-2 text-xl font-semibold">
          {metrics.topProduct?.name ?? "Sem vendas no período"}
        </p>
        {metrics.topProduct && (
          <p className="mt-1 text-sm text-muted-foreground">
            {metrics.topProduct.quantity} unidade(s)
          </p>
        )}
      </section>
    </div>
  )
}
function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border bg-card p-5">
      <p className="text-xs text-muted-foreground">{label}</p>
      <strong className="mt-3 block text-2xl text-primary">{value}</strong>
    </div>
  )
}
