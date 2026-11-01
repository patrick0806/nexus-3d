"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import { AdminOrderAddressForm } from "@/components/admin/admin-order-address-form"
import {
  AdminErrorState,
  AdminLoadingState,
} from "@/components/admin/admin-states"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { formatCep } from "@/lib/formats"
import { formatMoney } from "@/lib/pricing"
import {
  orderStatusLabel,
  paymentMethodLabel,
  paymentStatusLabel,
  shippingStatusLabel,
} from "@/lib/order-labels"
import {
  createAdminShipping,
  getAdminOrder,
  lookupAdminCep,
  syncAdminShipping,
  updateAdminOrderAddress,
  updateAdminOrderStatus,
} from "@/services/admin/orders"
import type { Order } from "@/types/order"

type Address = {
  recipientName: string
  zipCode: string
  street: string
  number: string
  complement: string
  neighborhood: string
  city: string
  state: string
}
const emptyAddress: Address = {
  recipientName: "",
  zipCode: "",
  street: "",
  number: "",
  complement: "",
  neighborhood: "",
  city: "",
  state: "",
}

export default function AdminOrderDetailPage() {
  const { id } = useParams<{ id: string }>()
  const [order, setOrder] = useState<Order | null>(null)
  const [state, setState] = useState<"loading" | "ready" | "error">("loading")
  const [address, setAddress] = useState<Address>(emptyAddress)
  const [addressOpen, setAddressOpen] = useState(false)
  const [lookupStatus, setLookupStatus] = useState<
    "idle" | "loading" | "error"
  >("idle")
  const [pending, setPending] = useState(false)
  const [action, setAction] = useState<
    "PAID" | "CANCELLED" | "COMPLETED" | null
  >(null)
  const [shippingAction, setShippingAction] = useState<
    "create" | "sync" | null
  >(null)
  const [error, setError] = useState("")
  useEffect(() => {
    let active = true
    void getAdminOrder(id)
      .then((data) => {
        if (!active) return
        setOrder(data as unknown as Order)
        setState("ready")
      })
      .catch(() => active && setState("error"))
    return () => {
      active = false
    }
  }, [id])
  if (state === "loading")
    return (
      <main className="mx-auto max-w-5xl px-6 py-10">
        <AdminLoadingState label="Carregando pedido…" />
      </main>
    )
  if (state === "error" || !order)
    return (
      <main className="mx-auto max-w-5xl px-6 py-10">
        <AdminErrorState label="Não foi possível carregar este pedido." />
      </main>
    )
  const currentOrder = order
  const shipping = currentOrder.shippingAddressSnapshot ?? currentOrder.address
  const addressLine = shipping
    ? `${shipping.street ?? ""}, ${shipping.number ?? "s/n"} · ${shipping.neighborhood ?? ""} · ${shipping.city ?? ""}/${shipping.state ?? ""} · CEP: ${formatCep(shipping.zipCode ?? "")}`
    : "Endereço não informado"
  async function changeStatus(nextStatus: "PAID" | "CANCELLED" | "COMPLETED") {
    setAction(nextStatus)
    setError("")
    try {
      setOrder(
        (await updateAdminOrderStatus(
          currentOrder.id,
          nextStatus
        )) as unknown as Order
      )
    } catch {
      setError("Não foi possível alterar o status do pedido.")
    } finally {
      setAction(null)
    }
  }
  async function saveAddress(values: Address) {
    setPending(true)
    try {
      setOrder(
        (await updateAdminOrderAddress(
          currentOrder.id,
          values
        )) as unknown as Order
      )
      setAddressOpen(false)
    } catch {
      setError("Não foi possível salvar o endereço.")
    } finally {
      setPending(false)
    }
  }
  async function lookup(zip: string) {
    if (zip.replace(/\D/g, "").length !== 8) return
    setLookupStatus("loading")
    try {
      const data = await lookupAdminCep(zip)
      setAddress((current) => ({
        ...current,
        street: data.street ?? current.street,
        neighborhood: data.neighborhood ?? current.neighborhood,
        city: data.city ?? current.city,
        state: data.state ?? current.state,
      }))
      setLookupStatus("idle")
    } catch {
      setLookupStatus("error")
    }
  }
  async function shippingActionRun(kind: "create" | "sync") {
    setShippingAction(kind)
    setError("")
    try {
      const result =
        kind === "create"
          ? await createAdminShipping(currentOrder.orderNumber)
          : await syncAdminShipping(currentOrder.orderNumber)
      setOrder(result as unknown as Order)
    } catch {
      setError("Não foi possível atualizar o envio.")
    } finally {
      setShippingAction(null)
    }
  }
  return (
    <main className="mx-auto max-w-5xl px-6 py-10">
      <Link
        href="/admin/pedidos"
        className="text-xs font-bold text-muted-foreground uppercase"
      >
        ← Pedidos
      </Link>
      <header className="mt-6">
        <p className="text-xs font-bold tracking-widest text-primary uppercase">
          Detalhes do pedido
        </p>
        <h1 className="mt-2 text-4xl">#{order.orderNumber}</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {order.user?.name ?? order.customerName ?? "Usuário"} ·{" "}
          {order.user?.email ?? order.customerEmail ?? "E-mail não informado"}
        </p>
      </header>
      {error && (
        <p role="alert" className="mt-4 text-sm text-destructive">
          {error}
        </p>
      )}
      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_300px]">
        <section className="grid gap-6 rounded-2xl border bg-card p-6">
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <p className="text-xs font-bold text-muted-foreground uppercase">
                Cliente
              </p>
              <p className="mt-2 font-medium">
                {order.user?.name ?? order.customerName ?? "Usuário"}
              </p>
              <p className="text-sm text-muted-foreground">
                {order.customerPhone ?? "Telefone não informado"}
              </p>
            </div>
            <div>
              <p className="text-xs font-bold text-muted-foreground uppercase">
                Pagamento
              </p>
              <p className="mt-2 font-medium">
                {paymentMethodLabel(
                  order.payment?.method ?? order.paymentMethod
                )}
              </p>
              <p className="text-sm text-muted-foreground">
                {paymentStatusLabel(
                  order.payment?.status ?? order.paymentStatus
                )}
              </p>
            </div>
          </div>
          <div className="border-t pt-5">
            <div className="flex justify-between">
              <p className="text-xs font-bold text-muted-foreground uppercase">
                Entrega
              </p>
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  setAddress({
                    ...emptyAddress,
                    recipientName:
                      order.shippingAddressSnapshot?.recipientName ??
                      order.customerName ??
                      "",
                    zipCode: formatCep(shipping?.zipCode ?? ""),
                    street: shipping?.street ?? "",
                    number: shipping?.number ?? "",
                    complement: shipping?.complement ?? "",
                    neighborhood: shipping?.neighborhood ?? "",
                    city: shipping?.city ?? "",
                    state: shipping?.state ?? "",
                  })
                  setAddressOpen(true)
                }}
              >
                Editar endereço
              </Button>
            </div>
            <p className="mt-2 font-medium">
              {order.shippingAddressSnapshot?.recipientName ??
                order.customerName ??
                "Destinatário"}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">{addressLine}</p>
          </div>
          <div className="border-t pt-5">
            <p className="text-xs font-bold text-muted-foreground uppercase">
              Itens
            </p>
            {order.items?.map((item) => (
              <div
                key={item.id ?? `${item.productId}-${item.variantId}`}
                className="flex justify-between gap-4 border-b py-3 text-sm last:border-0"
              >
                <span>
                  {item.quantity}x {item.productName}
                  {item.variantNameSnapshot
                    ? ` — ${item.variantNameSnapshot}`
                    : ""}
                </span>
                <span>{formatMoney(item.totalPrice)}</span>
              </div>
            ))}
          </div>
        </section>
        <aside className="grid content-start gap-4">
          <div className="rounded-2xl border bg-card p-5">
            <p className="text-xs font-bold text-muted-foreground uppercase">
              Resumo
            </p>
            <div className="mt-4 flex justify-between font-semibold">
              <span>Total</span>
              <span>{formatMoney(order.totalAmount ?? order.total)}</span>
            </div>
            <p className="mt-2 text-sm text-muted-foreground">
              Status: {orderStatusLabel(order.status)}
            </p>
          </div>
          <div className="grid gap-2 rounded-2xl border bg-card p-5">
            <p className="text-xs font-bold text-muted-foreground uppercase">
              Ações de status
            </p>
            {(["PAID", "CANCELLED", "COMPLETED"] as const).map((next) => (
              <Button
                key={next}
                variant={next === "CANCELLED" ? "destructive" : "outline"}
                disabled={
                  Boolean(action) ||
                  (next === "PAID" && order.status !== "PENDING_PAYMENT") ||
                  (next === "COMPLETED" && order.status !== "PAID")
                }
                onClick={() => void changeStatus(next)}
              >
                {action === next
                  ? "Atualizando…"
                  : next === "PAID"
                    ? "Marcar como pago"
                    : next === "CANCELLED"
                      ? "Cancelar pedido"
                      : "Concluir pedido"}
              </Button>
            ))}
          </div>
          <div className="grid gap-2 rounded-2xl border bg-card p-5">
            <p className="text-xs font-bold text-muted-foreground uppercase">
              Frete
            </p>
            <p className="text-sm">
              {shippingStatusLabel(order.melhorEnvioStatus)}
            </p>
            <Button
              variant="outline"
              disabled={Boolean(shippingAction)}
              onClick={() => void shippingActionRun("create")}
            >
              {shippingAction === "create" ? "Criando…" : "Criar envio"}
            </Button>
            <Button
              variant="outline"
              disabled={Boolean(shippingAction)}
              onClick={() => void shippingActionRun("sync")}
            >
              {shippingAction === "sync"
                ? "Sincronizando…"
                : "Sincronizar envio"}
            </Button>
          </div>
        </aside>
      </div>
      <Dialog open={addressOpen} onOpenChange={setAddressOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Editar endereço de entrega</DialogTitle>
          </DialogHeader>
          <AdminOrderAddressForm
            initial={address}
            pending={pending}
            lookupStatus={lookupStatus}
            onLookup={lookup}
            onSubmit={saveAddress}
            onCancel={() => setAddressOpen(false)}
          />
        </DialogContent>
      </Dialog>
    </main>
  )
}
