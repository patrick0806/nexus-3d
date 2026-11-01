"use client"

import { useEffect, useState } from "react"
import { AdminConfirmDialog } from "@/components/admin/admin-confirm-dialog"
import { AdminThemeForm } from "@/components/admin/admin-theme-form"
import {
  AdminEmptyState,
  AdminErrorState,
  AdminLoadingState,
  AdminPageHeader,
  AdminPagination,
} from "@/components/admin/admin-states"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  createAdminTheme,
  deleteAdminTheme,
  listAdminThemes,
  updateAdminTheme,
  uploadAdminThemeImage,
} from "@/services/admin/themes"
import type { AdminTheme } from "@/types/admin"

export default function AdminThemesPage() {
  const [items, setItems] = useState<AdminTheme[]>([])
  const [page, setPage] = useState(1)
  const [reloadKey, setReloadKey] = useState(0)
  const [totalPages, setTotalPages] = useState(1)
  const [state, setState] = useState<"loading" | "ready" | "error">("loading")
  const [editing, setEditing] = useState<AdminTheme | null>(null)
  const [dialog, setDialog] = useState(false)
  const [pending, setPending] = useState(false)
  const [deleting, setDeleting] = useState<AdminTheme | null>(null)
  const [error, setError] = useState("")
  useEffect(() => {
    let active = true
    void listAdminThemes(page)
      .then((data) => {
        if (active) {
          setItems(data.content)
          setTotalPages(Math.max(1, data.totalPages ?? 1))
          setState("ready")
        }
      })
      .catch(() => active && setState("error"))
    return () => {
      active = false
    }
  }, [page, reloadKey])
  async function save(values: {
    name: string
    image?: File | null
    removeImage?: boolean
  }) {
    setPending(true)
    setError("")
    try {
      const result = editing
        ? await updateAdminTheme(editing.id, {
            name: values.name,
            ...(values.removeImage ? { imageUrl: null, imageKey: null } : {}),
          })
        : await createAdminTheme({ name: values.name, isActive: true })
      const ticket = values.image
        ? await uploadAdminThemeImage(result.id, values.image)
        : null
      setItems((current) =>
        editing
          ? current.map((item) =>
              item.id === result.id
                ? {
                    ...item,
                    ...result,
                    imageUrl:
                      ticket?.fileUrl ??
                      (values.removeImage ? null : item.imageUrl),
                    imageKey:
                      ticket?.key ??
                      (values.removeImage ? null : item.imageKey),
                  }
                : item
            )
          : [
              {
                ...result,
                imageUrl: ticket?.fileUrl ?? result.imageUrl,
                imageKey: ticket?.key ?? result.imageKey,
              },
              ...current,
            ]
      )
      setDialog(false)
    } catch {
      setError("Não foi possível salvar o tema.")
    } finally {
      setPending(false)
    }
  }
  async function remove() {
    if (!deleting) return
    setPending(true)
    try {
      await deleteAdminTheme(deleting.id)
      setItems((current) => current.filter((item) => item.id !== deleting.id))
      setDeleting(null)
    } catch {
      setError("Não foi possível excluir o tema.")
    } finally {
      setPending(false)
    }
  }
  async function toggle(item: AdminTheme) {
    try {
      const result = await updateAdminTheme(item.id, {
        isActive: !item.isActive,
      })
      setItems((current) =>
        current.map((entry) => (entry.id === result.id ? result : entry))
      )
    } catch {
      setError("Não foi possível alterar o status.")
    }
  }
  return (
    <main className="mx-auto max-w-5xl px-6 py-10">
      <AdminPageHeader
        eyebrow="Módulo de temas"
        title="Temas"
        description="Cadastre os temas disponíveis para os produtos."
        action={
          <Button
            onClick={() => {
              setEditing(null)
              setDialog(true)
            }}
          >
            Novo tema
          </Button>
        }
      />
      {error && (
        <p role="alert" className="mt-4 text-sm text-destructive">
          {error}
        </p>
      )}
      {state === "loading" && <AdminLoadingState label="Carregando temas…" />}
      {state === "error" && (
        <AdminErrorState
          label="Não foi possível carregar os temas."
          onRetry={() => setReloadKey((value) => value + 1)}
        />
      )}
      {state === "ready" && !items.length && (
        <AdminEmptyState label="Nenhum tema cadastrado." />
      )}
      {state === "ready" && !!items.length && (
        <div className="mt-6 overflow-hidden rounded-2xl border bg-card">
          <div className="grid grid-cols-[72px_1fr_120px_220px] border-b p-4 text-xs font-bold text-muted-foreground uppercase">
            <span>Imagem</span>
            <span>Tema</span>
            <span>Status</span>
            <span>Ações</span>
          </div>
          {items.map((item) => (
            <div
              key={item.id}
              className="grid grid-cols-[72px_1fr_120px_220px] items-center border-b p-4 last:border-0"
            >
              <div>
                {item.imageUrl ? (
                  <img
                    src={item.imageUrl}
                    alt=""
                    className="h-12 w-12 rounded-md object-cover"
                  />
                ) : (
                  <div className="h-12 w-12 rounded-md bg-muted" />
                )}
              </div>
              <div>
                <p className="font-medium">{item.name}</p>
                <p className="text-xs text-muted-foreground">
                  /{item.slug ?? "slug pendente"}
                </p>
              </div>
              <span
                className={
                  item.isActive
                    ? "text-xs text-success"
                    : "text-xs text-muted-foreground"
                }
              >
                {item.isActive ? "Ativo" : "Inativo"}
              </span>
              <div className="flex gap-3 text-xs">
                <button
                  className="font-semibold text-primary"
                  onClick={() => {
                    setEditing(item)
                    setDialog(true)
                  }}
                >
                  Editar
                </button>
                <button onClick={() => void toggle(item)}>
                  {item.isActive ? "Desativar" : "Ativar"}
                </button>
                <button
                  className="text-destructive"
                  onClick={() => setDeleting(item)}
                >
                  Excluir
                </button>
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
      <Dialog open={dialog} onOpenChange={setDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? "Editar tema" : "Novo tema"}</DialogTitle>
          </DialogHeader>
          <AdminThemeForm
            initialName={editing?.name}
            initialImageUrl={editing?.imageUrl}
            pending={pending}
            onSubmit={save}
            onCancel={() => setDialog(false)}
          />
        </DialogContent>
      </Dialog>
      <AdminConfirmDialog
        open={Boolean(deleting)}
        title="Excluir tema?"
        description="Temas vinculados a produtos não podem ser excluídos."
        pending={pending}
        onOpenChange={(open) => !open && setDeleting(null)}
        onConfirm={() => void remove()}
      />
    </main>
  )
}
