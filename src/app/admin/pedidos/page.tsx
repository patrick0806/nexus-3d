import { AdminPageHeader } from "@/components/admin/admin-states"
import { AdminOrderList } from "@/components/admin/admin-order-list"

export default function AdminOrdersPage() {
  return (
    <main className="mx-auto max-w-7xl px-6 py-10">
      <AdminPageHeader
        eyebrow="Módulo de pedidos"
        title="Pedidos"
        description="Acompanhe pagamentos, clientes e próximos passos."
      />
      <AdminOrderList />
    </main>
  )
}
