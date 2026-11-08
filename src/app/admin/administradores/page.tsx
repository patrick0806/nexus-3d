import { AdminPageHeader } from "@/components/admin/admin-states"
import { AdminAdministratorList } from "@/components/admin/admin-administrator-list"

export default function AdministratorsPage() {
  return (
    <main className="mx-auto max-w-7xl px-6 py-10">
      <AdminPageHeader
        eyebrow="Módulo de segurança"
        title="Administradores"
        description="Convide administradores e gerencie o acesso e o autenticador MFA da equipe."
      />
      <AdminAdministratorList />
    </main>
  )
}
