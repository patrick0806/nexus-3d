"use client"

import { useEffect, useState } from "react"
import { RiDeleteBinLine, RiKey2Line, RiUserForbidLine } from "@remixicon/react"

import { AdminConfirmDialog } from "@/components/admin/admin-confirm-dialog"
import {
  AdminEmptyState,
  AdminErrorState,
  AdminLoadingState,
  AdminPagination,
} from "@/components/admin/admin-states"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import {
  deactivateAdministrator,
  deleteAdministrator,
  inviteAdministrator,
  listAdministrators,
  resetAdministratorMfa,
} from "@/services/admin/administrators"
import type { AdminUser } from "@/types/admin"

type PendingAction = "reset" | "deactivate" | "delete"

function actionCopy(action: PendingAction) {
  if (action === "reset")
    return { title: "Resetar autenticador?", confirm: "Resetar MFA" }
  if (action === "deactivate")
    return { title: "Desativar administrador?", confirm: "Desativar" }
  return { title: "Excluir administrador?", confirm: "Excluir" }
}

export function AdminAdministratorList() {
  const [admins, setAdmins] = useState<AdminUser[]>([])
  const [name, setName] = useState("")
  const [active, setActive] = useState<"all" | "true" | "false">("all")
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [state, setState] = useState<"loading" | "ready" | "error">("loading")
  const [reload, setReload] = useState(0)
  const [inviteOpen, setInviteOpen] = useState(false)
  const [inviteName, setInviteName] = useState("")
  const [inviteEmail, setInviteEmail] = useState("")
  const [pending, setPending] = useState(false)
  const [notice, setNotice] = useState("")
  const [error, setError] = useState("")
  const [selected, setSelected] = useState<AdminUser | null>(null)
  const [pendingAction, setPendingAction] = useState<PendingAction | null>(null)

  useEffect(() => {
    let live = true
    void listAdministrators({
      page,
      name: name.trim() || undefined,
      isActive: active === "all" ? undefined : active === "true",
    })
      .then((data) => {
        if (!live) return
        setAdmins(data.content)
        setTotalPages(Math.max(1, data.totalPages ?? 1))
        setState("ready")
      })
      .catch(() => live && setState("error"))
    return () => {
      live = false
    }
  }, [active, name, page, reload])

  async function sendInvite(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setPending(true)
    setError("")
    try {
      await inviteAdministrator({
        name: inviteName.trim(),
        email: inviteEmail.trim(),
      })
      setInviteOpen(false)
      setInviteName("")
      setInviteEmail("")
      setNotice("Convite enviado. O administrador receberá um link por e-mail.")
      setReload((value) => value + 1)
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Não foi possível enviar o convite."
      )
    } finally {
      setPending(false)
    }
  }

  async function confirmAction() {
    if (!selected || !pendingAction) return
    setPending(true)
    setError("")
    try {
      if (pendingAction === "reset") {
        await resetAdministratorMfa(selected.id)
        setNotice(
          `O MFA de ${selected.name} foi resetado. Ele deverá configurar o autenticador no próximo login.`
        )
      } else if (pendingAction === "deactivate") {
        await deactivateAdministrator(selected.id)
        setNotice(`${selected.name} foi desativado.`)
      } else {
        await deleteAdministrator(selected.id)
        setNotice(`${selected.name} foi excluído.`)
      }
      setSelected(null)
      setPendingAction(null)
      setReload((value) => value + 1)
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Não foi possível concluir a ação."
      )
    } finally {
      setPending(false)
    }
  }

  return (
    <>
      <div className="mt-8 grid gap-3 md:grid-cols-[1fr_180px_auto]">
        <Input
          value={name}
          onChange={(event) => {
            setPage(1)
            setName(event.target.value)
          }}
          placeholder="Buscar por nome"
          className="h-11"
        />
        <select
          value={active}
          onChange={(event) => {
            setPage(1)
            setActive(event.target.value as typeof active)
          }}
          className="h-11 rounded-lg border border-input bg-background px-3 text-sm"
        >
          <option value="all">Todos os status</option>
          <option value="true">Ativos</option>
          <option value="false">Desativados</option>
        </select>
        <Button
          type="button"
          onClick={() => {
            setNotice("")
            setError("")
            setInviteOpen(true)
          }}
        >
          Convidar administrador
        </Button>
      </div>
      {notice && (
        <p
          role="status"
          className="mt-4 rounded-lg border border-primary/30 bg-primary/5 p-3 text-sm text-primary"
        >
          {notice}
        </p>
      )}
      {error && (
        <p
          role="alert"
          className="mt-4 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive"
        >
          {error}
        </p>
      )}
      {state === "loading" && (
        <AdminLoadingState label="Carregando administradores…" />
      )}
      {state === "error" && (
        <AdminErrorState
          label="Não foi possível carregar os administradores."
          onRetry={() => setReload((value) => value + 1)}
        />
      )}
      {state === "ready" && !admins.length && (
        <div className="mt-6">
          <AdminEmptyState label="Nenhum administrador encontrado." />
        </div>
      )}
      {state === "ready" && !!admins.length && (
        <div className="mt-6 overflow-hidden rounded-2xl border bg-card">
          <div className="hidden grid-cols-[1fr_1fr_120px_120px_260px] border-b p-4 text-xs font-bold text-muted-foreground uppercase md:grid">
            <span>Administrador</span>
            <span>E-mail</span>
            <span>MFA</span>
            <span>Status</span>
            <span>Ações</span>
          </div>
          {admins.map((admin) => (
            <div
              key={admin.id}
              className="grid gap-4 border-b p-4 last:border-0 md:grid-cols-[1fr_1fr_120px_120px_260px] md:items-center"
            >
              <span>
                <strong className="block">{admin.name}</strong>
                <small className="text-xs text-muted-foreground">
                  {admin.id}
                </small>
              </span>
              <span className="text-sm text-muted-foreground">
                {admin.email}
              </span>
              <span
                className={
                  admin.mfaEnabled
                    ? "text-xs text-success"
                    : "text-xs text-warning"
                }
              >
                {admin.mfaEnabled ? "Configurado" : "Pendente"}
              </span>
              <span
                className={
                  admin.isActive
                    ? "text-xs text-success"
                    : "text-xs text-muted-foreground"
                }
              >
                {admin.isActive ? "Ativo" : "Desativado"}
              </span>
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setSelected(admin)
                    setPendingAction("reset")
                  }}
                >
                  <RiKey2Line />
                  Resetar MFA
                </Button>
                {admin.isActive && (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setSelected(admin)
                      setPendingAction("deactivate")
                    }}
                  >
                    <RiUserForbidLine />
                    Desativar
                  </Button>
                )}
                <Button
                  type="button"
                  size="sm"
                  variant="destructive"
                  onClick={() => {
                    setSelected(admin)
                    setPendingAction("delete")
                  }}
                >
                  <RiDeleteBinLine />
                  Excluir
                </Button>
              </div>
            </div>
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
      <Dialog open={inviteOpen} onOpenChange={setInviteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Convidar administrador</DialogTitle>
            <DialogDescription>
              Enviaremos um link para que a pessoa defina a senha e configure o
              MFA.
            </DialogDescription>
          </DialogHeader>
          <form
            onSubmit={(event) => void sendInvite(event)}
            className="grid gap-4"
          >
            <Input
              required
              minLength={2}
              value={inviteName}
              onChange={(event) => setInviteName(event.target.value)}
              placeholder="Nome completo"
              autoFocus
            />
            <Input
              required
              type="email"
              value={inviteEmail}
              onChange={(event) => setInviteEmail(event.target.value)}
              placeholder="E-mail"
            />
            <DialogFooter>
              <Button type="submit" disabled={pending}>
                {pending ? "Enviando…" : "Enviar convite"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
      {selected && pendingAction && (
        <AdminConfirmDialog
          open={!!selected}
          title={actionCopy(pendingAction).title}
          confirmLabel={actionCopy(pendingAction).confirm}
          pending={pending}
          onOpenChange={(open) => {
            if (!open) {
              setSelected(null)
              setPendingAction(null)
            }
          }}
          onConfirm={() => void confirmAction()}
          description={
            pendingAction === "reset"
              ? `O autenticador de ${selected.name} será removido e todas as sessões dele serão encerradas.`
              : pendingAction === "deactivate"
                ? `${selected.name} perderá o acesso ao painel administrativo.`
                : `A conta de ${selected.name} será excluída permanentemente.`
          }
        />
      )}
    </>
  )
}
