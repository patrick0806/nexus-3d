"use client"
import Link from "next/link"
import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import {
  AdminErrorState,
  AdminLoadingState,
} from "@/components/admin/admin-states"
import { getAdminUser } from "@/services/admin/users"
import type { AdminUser } from "@/types/admin"
export default function AdminUserDetailPage() {
  const { id } = useParams<{ id: string }>()
  const [user, setUser] = useState<AdminUser | null>(null)
  const [state, setState] = useState<"loading" | "ready" | "error">("loading")
  useEffect(() => {
    let live = true
    void getAdminUser(id)
      .then((data) => {
        if (live) {
          setUser(data)
          setState("ready")
        }
      })
      .catch(() => live && setState("error"))
    return () => {
      live = false
    }
  }, [id])
  if (state === "loading")
    return (
      <main className="mx-auto max-w-4xl px-6 py-10">
        <AdminLoadingState label="Carregando usuário…" />
      </main>
    )
  if (state === "error" || !user)
    return (
      <main className="mx-auto max-w-4xl px-6 py-10">
        <AdminErrorState label="Não foi possível carregar o usuário." />
      </main>
    )
  return (
    <main className="mx-auto max-w-4xl px-6 py-10">
      <Link
        href="/admin/usuarios"
        className="text-xs font-bold text-muted-foreground uppercase"
      >
        ← Usuários
      </Link>
      <header className="mt-6">
        <p className="text-xs font-bold tracking-widest text-primary uppercase">
          Detalhe do usuário
        </p>
        <h1 className="mt-2 text-4xl">{user.name}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{user.email}</p>
      </header>
      <section className="mt-8 grid gap-4 rounded-2xl border bg-card p-6 sm:grid-cols-2">
        <Info label="E-mail" value={user.email} />
        <Info
          label="Perfil"
          value={user.role.includes("ADMIN") ? "Administrador" : "Cliente"}
        />
        <Info label="CPF" value={user.cpf ?? "Não informado"} />
        <Info label="Telefone" value={user.phoneNumber ?? "Não informado"} />
        <Info
          label="Nascimento"
          value={
            user.birthdate
              ? new Date(user.birthdate).toLocaleDateString("pt-BR")
              : "Não informado"
          }
        />
        <Info label="Status" value={user.isActive ? "Ativo" : "Inativo"} />
      </section>
    </main>
  )
}
function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs font-bold text-muted-foreground uppercase">
        {label}
      </p>
      <p className="mt-2">{value}</p>
    </div>
  )
}
