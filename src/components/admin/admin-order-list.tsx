"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { useForm } from "react-hook-form"
import { Button } from "@/components/ui/button"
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
import { listAdminOrders } from "@/services/admin/orders"
import { formatMoney } from "@/lib/pricing"
import type { AdminOrder } from "@/types/admin"

type Filters = { customer: string; orderNumber: string; status: string }
const statuses = [
  { value: "PENDING_PAYMENT", label: "Aguardando pagamento" },
  { value: "PAID", label: "Pago" },
  { value: "CANCELLED", label: "Cancelado" },
  { value: "COMPLETED", label: "Concluído" },
]
const label = (value: string) =>
  statuses.find((item) => item.value === value)?.label ?? value

export function AdminOrderList() {
  const { register, handleSubmit, setValue, watch } = useForm<Filters>({
    defaultValues: { customer: "", orderNumber: "", status: "all" },
  })
  const filters = watch()
  const [orders, setOrders] = useState<AdminOrder[]>([])
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [state, setState] = useState<"loading" | "ready" | "error">("loading")
  function load(values = filters) {
    setState("loading")
    void listAdminOrders({
      page,
      pageSize: 10,
      name: values.customer.trim() || undefined,
      orderNumber: values.orderNumber.trim() || undefined,
      status: values.status === "all" ? undefined : values.status,
    })
      .then((data) => {
        setOrders(data.content)
        setTotalPages(Math.max(1, data.totalPages ?? 1))
        setState("ready")
      })
      .catch(() => setState("error"))
  }
  useEffect(() => {
    load()
  }, [page])
  return (
    <>
      <form
        onSubmit={handleSubmit((values) => {
          setPage(1)
          load(values)
        })}
        className="mt-8 grid gap-3 md:grid-cols-[1fr_220px_220px_auto]"
      >
        <Input
          {...register("customer")}
          placeholder="Buscar por nome"
          className="h-11"
        />
        <Input
          {...register("orderNumber")}
          placeholder="Número do pedido"
          className="h-11"
        />
        <Select
          value={filters.status}
          onValueChange={(value) => setValue("status", value ?? "all")}
        >
          <SelectTrigger className="h-11">
            <SelectValue placeholder="Todos os status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos os status</SelectItem>
            {statuses.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button type="submit">Filtrar</Button>
      </form>
      {state === "loading" && <AdminLoadingState label="Carregando pedidos…" />}
      {state === "error" && (
        <AdminErrorState
          label="Não foi possível carregar os pedidos."
          onRetry={() => load()}
        />
      )}
      {state === "ready" && !orders.length && (
        <AdminEmptyState label="Nenhum pedido encontrado." />
      )}
      {state === "ready" && !!orders.length && (
        <div className="mt-6 overflow-hidden rounded-2xl border bg-card">
          <div className="grid grid-cols-[140px_1fr_180px_140px] border-b p-4 text-xs font-bold text-muted-foreground uppercase">
            <span>Pedido</span>
            <span>Cliente</span>
            <span>Status</span>
            <span>Total</span>
          </div>
          {orders.map((order) => (
            <Link
              key={order.id}
              href={`/admin/pedidos/${order.orderNumber}`}
              className="grid grid-cols-[140px_1fr_180px_140px] items-center border-b p-4 last:border-0 hover:bg-muted/40"
            >
              <span className="font-medium">#{order.orderNumber}</span>
              <span>
                {order.customerName ?? "Usuário"}
                <small className="block text-xs text-muted-foreground">
                  {order.customerEmail ?? "E-mail não informado"}
                </small>
              </span>
              <span>{label(order.status)}</span>
              <span>{formatMoney(order.totalAmount ?? order.total)}</span>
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
