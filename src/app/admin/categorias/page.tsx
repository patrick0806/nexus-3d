"use client"

import { useEffect, useState } from "react"
import { AdminConfirmDialog } from "@/components/admin/admin-confirm-dialog"
import { AdminCategoryForm } from "@/components/admin/admin-category-form"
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
  createAdminCategory,
  deleteAdminCategory,
  listAdminCategories,
  updateAdminCategory,
  uploadAdminCategoryImage,
} from "@/services/admin/categories"
import type { AdminCategory } from "@/types/admin"

export default function AdminCategoriesPage() {
  const [items, setItems] = useState<AdminCategory[]>([])
  const [page, setPage] = useState(1)
  const [reloadKey, setReloadKey] = useState(0)
  const [totalPages, setTotalPages] = useState(1)
  const [state, setState] = useState<"loading" | "ready" | "error">("loading")
  const [editing, setEditing] = useState<AdminCategory | null>(null)
  const [dialog, setDialog] = useState(false)
  const [pending, setPending] = useState(false)
  const [deleting, setDeleting] = useState<AdminCategory | null>(null)
  const [error, setError] = useState("")
  function load() {
    setState("loading")
    setReloadKey((value) => value + 1)
  }
  useEffect(() => {
    let active = true
    void listAdminCategories(page)
      .then((data) => {
        if (!active) return
        setItems(data.content)
        setTotalPages(Math.max(1, data.totalPages ?? 1))
        setState("ready")
      })
      .catch(() => {
        if (active) setState("error")
      })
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
        ? await updateAdminCategory(editing.id, {
            name: values.name,
            ...(values.removeImage ? { imageUrl: null, imageKey: null } : {}),
          })
        : await createAdminCategory({ name: values.name, isActive: true })
      const ticket = values.image
        ? await uploadAdminCategoryImage(result.id, values.image)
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
      setError("Não foi possível salvar a categoria.")
    } finally {
      setPending(false)
    }
  }
  async function toggle(item: AdminCategory) {
    try {
      const result = await updateAdminCategory(item.id, {
        isActive: !item.isActive,
      })
      setItems((current) =>
        current.map((entry) => (entry.id === result.id ? result : entry))
      )
    } catch {
      setError("Não foi possível alterar o status.")
    }
  }
  async function remove() {
    if (!deleting) return
    setPending(true)
    try {
      await deleteAdminCategory(deleting.id)
      setItems((current) => current.filter((item) => item.id !== deleting.id))
      setDeleting(null)
    } catch {
      setError(
        "Não foi possível excluir. A categoria pode estar vinculada a produtos."
      )
    } finally {
      setPending(false)
    }
  }
  return (
    <main className="mx-auto max-w-5xl px-6 py-10">
      <AdminPageHeader
        eyebrow="Módulo de categorias"
        title="Categorias"
        description="Organize as categorias do catálogo."
        action={
          <Button
            onClick={() => {
              setEditing(null)
              setDialog(true)
            }}
          >
            Nova categoria
          </Button>
        }
      />
      {error && (
        <p role="alert" className="mt-4 text-sm text-destructive">
          {error}
        </p>
      )}
      {state === "loading" && (
        <AdminLoadingState label="Carregando categorias…" />
      )}
      {state === "error" && (
        <AdminErrorState
          label="Não foi possível carregar as categorias."
          onRetry={load}
        />
      )}
      {state === "ready" && !items.length && (
        <AdminEmptyState label="Nenhuma categoria cadastrada." />
      )}
      {state === "ready" && !!items.length && (
        <div className="mt-6 overflow-hidden rounded-2xl border bg-card">
          <div className="grid grid-cols-[72px_1fr_120px_220px] border-b p-4 text-xs font-bold text-muted-foreground uppercase">
            <span>Imagem</span>
            <span>Categoria</span>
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
                {item.isActive ? "Ativa" : "Inativa"}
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
            <DialogTitle>
              {editing ? "Editar categoria" : "Nova categoria"}
            </DialogTitle>
          </DialogHeader>
          <AdminCategoryForm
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
        title="Excluir categoria?"
        description="Categorias vinculadas a produtos não podem ser excluídas."
        pending={pending}
        onOpenChange={(open) => !open && setDeleting(null)}
        onConfirm={() => void remove()}
      />
    </main>
  )
}
