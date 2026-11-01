import { AdminPageHeader } from "@/components/admin/admin-states"
import { AdminUserList } from "@/components/admin/admin-user-list"
export default function AdminUsersPage() {
  return (
    <main className="mx-auto max-w-7xl px-6 py-10">
      <AdminPageHeader
        eyebrow="Módulo de usuários"
        title="Usuários"
        description="Consulte os clientes cadastrados na loja."
      />
      <AdminUserList />
    </main>
  )
}
