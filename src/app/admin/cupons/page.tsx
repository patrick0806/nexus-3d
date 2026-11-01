"use client"

import { useEffect, useState } from "react"
import { AdminCouponForm } from "@/components/admin/admin-coupon-form"
import { AdminConfirmDialog } from "@/components/admin/admin-confirm-dialog"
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
  createAdminCoupon,
  deleteAdminCoupon,
  listAdminCoupons,
  updateAdminCoupon,
} from "@/services/admin/coupons"
import type { AdminCouponValues } from "@/lib/admin-coupon-schema"
import { formatMoney } from "@/lib/pricing"
import type { AdminCoupon } from "@/types/admin"

const date = (value?: string | null) =>
  value ? new Date(value).toLocaleDateString("pt-BR") : "Sem data"
export default function AdminCouponsPage() {
  const [items, setItems] = useState<AdminCoupon[]>([])
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [state, setState] = useState<"loading" | "ready" | "error">("loading")
  const [editing, setEditing] = useState<AdminCoupon | null>(null)
  const [dialog, setDialog] = useState(false)
  const [deleting, setDeleting] = useState<AdminCoupon | null>(null)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState("")
  const load = () => {
    setState("loading")
    void listAdminCoupons(page)
      .then((data) => {
        setItems(data.content)
        setTotalPages(Math.max(1, data.totalPages ?? 1))
        setState("ready")
      })
      .catch(() => {
        setState("error")
        setError("Não foi possível carregar os cupons.")
      })
  }
  useEffect(() => {
    let active = true
    void listAdminCoupons(page)
      .then((data) => {
        if (!active) return
        setItems(data.content)
        setTotalPages(Math.max(1, data.totalPages ?? 1))
        setState("ready")
      })
      .catch(() => active && setState("error"))
    return () => {
      active = false
    }
  }, [page])
  async function save(values: AdminCouponValues) {
    setPending(true)
    setError("")
    try {
      const payload = {
        ...values,
        code: values.code.toUpperCase(),
        description: values.description || undefined,
        startsAt: values.startsAt
          ? `${values.startsAt}T00:00:00.000Z`
          : undefined,
        expiresAt: values.expiresAt
          ? `${values.expiresAt}T23:59:59.000Z`
          : undefined,
        maxUses: values.maxUses === "" ? null : Number(values.maxUses),
      }
      const result = editing
        ? await updateAdminCoupon(editing.id, payload)
        : await createAdminCoupon(payload)
      setItems((current) =>
        editing
          ? current.map((item) => (item.id === result.id ? result : item))
          : [result, ...current]
      )
      setDialog(false)
      setEditing(null)
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Não foi possível salvar o cupom."
      )
    } finally {
      setPending(false)
    }
  }
  async function remove() {
    if (!deleting) return
    setPending(true)
    try {
      await deleteAdminCoupon(deleting.id)
      setItems((current) => current.filter((item) => item.id !== deleting.id))
      setDeleting(null)
    } catch {
      setError(
        "Não foi possível excluir o cupom. Ele pode estar sendo usado em pedidos."
      )
    } finally {
      setPending(false)
    }
  }
  return (
    <main className="mx-auto max-w-7xl px-6 py-10">
      <AdminPageHeader
        eyebrow="Módulo de cupons"
        title="Cupons"
        description="Crie descontos, defina validade e acompanhe o uso."
        action={
          <Button
            onClick={() => {
              setEditing(null)
              setDialog(true)
            }}
          >
            Novo cupom
          </Button>
        }
      />
      {error && (
        <p role="alert" className="mt-4 text-sm text-destructive">
          {error}
        </p>
      )}
      {state === "loading" && <AdminLoadingState label="Carregando cupons…" />}
      {state === "error" && (
        <AdminErrorState
          label="Não foi possível carregar os cupons."
          onRetry={load}
        />
      )}
      {state === "ready" && !items.length && (
        <AdminEmptyState label="Nenhum cupom cadastrado." />
      )}
      {state === "ready" && !!items.length && (
        <div className="mt-6 overflow-x-auto rounded-2xl border bg-card">
          <div className="grid min-w-[900px] grid-cols-[140px_1fr_180px_120px_130px_170px] border-b p-4 text-xs font-bold text-muted-foreground uppercase">
            <span>Código</span>
            <span>Descrição</span>
            <span>Validade</span>
            <span>Uso</span>
            <span>Desconto</span>
            <span>Ações</span>
          </div>
          {items.map((item) => (
            <div
              key={item.id}
              className="grid min-w-[900px] grid-cols-[140px_1fr_180px_120px_130px_170px] items-center border-b p-4 last:border-0"
            >
              <strong>{item.code}</strong>
              <span className="truncate text-sm text-muted-foreground">
                {item.description || "Sem descrição"}
              </span>
              <span className="text-xs text-muted-foreground">
                {date(item.startsAt)} até {date(item.expiresAt)}
              </span>
              <span className="text-xs">
                {item.usedCount ?? 0}
                {item.maxUses == null ? " / ∞" : ` / ${item.maxUses}`}
              </span>
              <span className="font-semibold text-primary">
                {item.discountType === "PERCENTAGE"
                  ? `${item.discountValue}%`
                  : formatMoney(item.discountValue)}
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
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editing ? "Editar cupom" : "Novo cupom"}</DialogTitle>
          </DialogHeader>
          <AdminCouponForm
            coupon={editing}
            pending={pending}
            onSubmit={save}
            onCancel={() => setDialog(false)}
          />
        </DialogContent>
      </Dialog>
      <AdminConfirmDialog
        open={Boolean(deleting)}
        title="Excluir cupom?"
        description="Essa ação não pode ser desfeita."
        pending={pending}
        onOpenChange={(open) => !open && setDeleting(null)}
        onConfirm={() => void remove()}
      />
    </main>
  )
}
