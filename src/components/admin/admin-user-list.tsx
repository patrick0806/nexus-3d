"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  AdminEmptyState,
  AdminErrorState,
  AdminLoadingState,
  AdminPagination,
} from "@/components/admin/admin-states"
import { listAdminUsers } from "@/services/admin/users"
import type { AdminUser } from "@/types/admin"

const roleLabel = (role: string) =>
  role.includes("ADMIN") ? "Administrador" : "Cliente"
export function AdminUserList() {
  const [users, setUsers] = useState<AdminUser[]>([])
  const [name, setName] = useState("")
  const [role, setRole] = useState("all")
  const [active, setActive] = useState("all")
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [state, setState] = useState<"loading" | "ready" | "error">("loading")
  useEffect(() => {
    let live = true
    void listAdminUsers({
      page,
      name: name.trim() || undefined,
      role: role === "all" ? undefined : role,
      isActive: active === "all" ? undefined : active === "true",
    })
      .then((data) => {
        if (!live) return
        setUsers(data.content)
        setTotalPages(Math.max(1, data.totalPages ?? 1))
        setState("ready")
      })
      .catch(() => live && setState("error"))
    return () => {
      live = false
    }
  }, [active, name, page, role])
  return (
    <>
      <div className="mt-8 grid gap-3 md:grid-cols-[1fr_180px_180px]">
        <Input
          value={name}
          onChange={(event) => {
            setPage(1)
            setName(event.target.value)
          }}
          placeholder="Buscar por nome"
          className="h-11"
        />
        <Select
          value={role}
          onValueChange={(value) => {
            setPage(1)
            setRole(value ?? "all")
          }}
        >
          <SelectTrigger className="h-11">
            <SelectValue placeholder="Todos os perfis" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos os perfis</SelectItem>
            <SelectItem value="USER">Clientes</SelectItem>
            <SelectItem value="ADMIN">Administradores</SelectItem>
          </SelectContent>
        </Select>
        <Select
          value={active}
          onValueChange={(value) => {
            setPage(1)
            setActive(value ?? "all")
          }}
        >
          <SelectTrigger className="h-11">
            <SelectValue placeholder="Todos os status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos os status</SelectItem>
            <SelectItem value="true">Ativos</SelectItem>
            <SelectItem value="false">Inativos</SelectItem>
          </SelectContent>
        </Select>
      </div>
      {state === "loading" && (
        <AdminLoadingState label="Carregando usuários…" />
      )}
      {state === "error" && (
        <AdminErrorState
          label="Não foi possível carregar os usuários."
          onRetry={() => setPage((value) => value)}
        />
      )}
      {state === "ready" && !users.length && (
        <AdminEmptyState label="Nenhum usuário encontrado." />
      )}
      {state === "ready" && !!users.length && (
        <div className="mt-6 overflow-hidden rounded-2xl border bg-card">
          <div className="grid grid-cols-[1fr_1fr_160px_120px] border-b p-4 text-xs font-bold text-muted-foreground uppercase">
            <span>Usuário</span>
            <span>E-mail</span>
            <span>Perfil</span>
            <span>Status</span>
          </div>
          {users.map((user) => (
            <Link
              key={user.id}
              href={`/admin/usuarios/${user.id}`}
              className="grid grid-cols-[1fr_1fr_160px_120px] items-center border-b p-4 last:border-0 hover:bg-muted/40"
            >
              <span>
                <strong className="block">{user.name}</strong>
                <small className="text-xs text-muted-foreground">
                  {user.id}
                </small>
              </span>
              <span className="text-sm text-muted-foreground">
                {user.email}
              </span>
              <span>{roleLabel(user.role)}</span>
              <span
                className={
                  user.isActive
                    ? "text-xs text-success"
                    : "text-xs text-muted-foreground"
                }
              >
                {user.isActive ? "Ativo" : "Inativo"}
              </span>
            </Link>
          ))}
        </div>
      )}
      {state === "ready" && (
        <AdminPagination
          page={page}
          totalPages={totalPages}
          onPageChange={setPage}
        />
      )}
    </>
  )
}
