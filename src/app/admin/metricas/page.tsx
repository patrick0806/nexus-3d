import { AdminPageHeader } from "@/components/admin/admin-states"
import { AdminMetricsPageContent } from "@/components/admin/admin-metrics-page"
export default function AdminMetricsPage() {
  return (
    <main className="mx-auto max-w-7xl px-6 py-10">
      <AdminPageHeader
        eyebrow="Módulo de métricas"
        title="Métricas"
        description="Acompanhe vendas, pedidos e produtos da operação."
      />
      <AdminMetricsPageContent />
    </main>
  )
}
