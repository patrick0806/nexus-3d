"use client"

import { useState } from "react"
import Image from "next/image"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { MoneyInput } from "@/components/ui/money-input"
import { AdminProductGallery } from "@/components/admin/admin-product-gallery"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import type { ProductVariant } from "@/types/product"

export function AdminVariantEditor({
  productId,
  productName,
  variants,
  onChange,
  onCreate,
  onUpdate,
  onDelete,
}: {
  productId: string
  productName: string
  variants: ProductVariant[]
  onChange: (variants: ProductVariant[]) => void
  onCreate: (data: Record<string, unknown>) => Promise<ProductVariant>
  onUpdate: (
    variantId: string,
    data: Record<string, unknown>
  ) => Promise<ProductVariant>
  onDelete: (variantId: string) => Promise<void>
}) {
  const [newName, setNewName] = useState("")
  const [newSku, setNewSku] = useState("")
  const [newPrice, setNewPrice] = useState(0)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState("")

  async function create() {
    if (!newName.trim()) return setError("Informe o nome da variação.")
    setPending(true)
    setError("")
    try {
      const created = await onCreate({
        name: newName.trim(),
        sku: newSku.trim() || undefined,
        price: newPrice,
        stock: 0,
        isActive: true,
        attributes: {},
      })
      onChange([...variants, created])
      setNewName("")
      setNewSku("")
      setNewPrice(0)
    } catch {
      setError("Não foi possível criar a variação.")
    } finally {
      setPending(false)
    }
  }

  async function update(
    variant: ProductVariant,
    data: Record<string, unknown>
  ) {
    setPending(true)
    setError("")
    try {
      const updated = await onUpdate(variant.id, data)
      onChange(
        variants.map((item) =>
          item.id === updated.id ? { ...item, ...updated } : item
        )
      )
    } catch {
      setError("Não foi possível atualizar a variação.")
    } finally {
      setPending(false)
    }
  }

  async function remove(variant: ProductVariant) {
    if (variants.length <= 1)
      return setError("O produto precisa manter pelo menos uma variação.")
    setPending(true)
    setError("")
    try {
      await onDelete(variant.id)
      onChange(variants.filter((item) => item.id !== variant.id))
    } catch {
      setError("Não foi possível excluir a variação.")
    } finally {
      setPending(false)
    }
  }

  return (
    <section className="grid gap-5 rounded-2xl border border-border bg-card p-6">
      <div>
        <h2 className="text-xl">Variações</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Gerencie SKU, preço e disponibilidade de cada opção.
        </p>
      </div>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <div className="grid gap-3 rounded-xl border border-dashed border-border p-4 sm:grid-cols-[1fr_1fr_150px_auto]">
        <Input
          value={newName}
          onChange={(event) => setNewName(event.target.value)}
          placeholder="Nome da variação"
          className="h-10 bg-background"
        />
        <Input
          value={newSku}
          onChange={(event) => setNewSku(event.target.value)}
          placeholder="SKU opcional"
          className="h-10 bg-background"
        />
        <MoneyInput
          value={newPrice}
          onChange={setNewPrice}
          className="h-10 bg-background"
        />
        <Button
          type="button"
          onClick={() => void create()}
          disabled={pending}
          className="h-10"
        >
          Adicionar
        </Button>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {variants.map((variant) => (
          <VariantCard
            key={variant.id}
            variant={variant}
            pending={pending}
            productId={productId}
            productName={productName}
            onSave={(data) => update(variant, data)}
            onDelete={() => void remove(variant)}
            onChange={(images) =>
              onChange(
                variants.map((item) =>
                  item.id === variant.id ? { ...item, images } : item
                )
              )
            }
          />
        ))}
      </div>
    </section>
  )
}

function VariantCard({
  variant,
  pending,
  productId,
  productName,
  onSave,
  onDelete,
  onChange,
}: {
  variant: ProductVariant
  pending: boolean
  productId: string
  productName: string
  onSave: (data: Record<string, unknown>) => Promise<void>
  onDelete: () => void
  onChange: (images: NonNullable<ProductVariant["images"]>) => void
}) {
  const [open, setOpen] = useState(false)
  return (
    <div className="grid gap-3 rounded-xl border border-border bg-background p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="grid size-16 shrink-0 place-items-center overflow-hidden rounded-lg bg-secondary">
          {variant.images?.[0]?.url ? (
            <Image
              src={variant.images[0].url}
              alt={variant.images[0].altText ?? variant.name}
              width={64}
              height={64}
              unoptimized
              className="size-full object-cover"
            />
          ) : (
            <span className="text-primary">◇</span>
          )}
        </div>
        <div className="min-w-0">
          <p className="truncate font-semibold">{variant.name}</p>
          <p className="mt-1 text-xs text-muted-foreground">
            {variant.sku || "Sem SKU"} · {variant.images?.length ?? 0}{" "}
            imagem(ns)
          </p>
        </div>
        <span className="rounded-full bg-primary/10 px-2 py-1 text-xs font-semibold text-primary">
          {variant.price == null
            ? "Sem preço"
            : `R$ ${Number(variant.price).toFixed(2).replace(".", ",")}`}
        </span>
      </div>
      <div className="flex items-center justify-between gap-2">
        <span
          className={
            variant.status === "ARCHIVED" || variant.isActive === false
              ? "text-xs text-muted-foreground"
              : "text-xs text-success"
          }
        >
          {variant.status === "ARCHIVED" || variant.isActive === false
            ? "Inativa"
            : "Ativa"}
        </span>
        <Button type="button" size="sm" onClick={() => setOpen(true)}>
          Editar variação
        </Button>
      </div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[calc(100dvh-2rem)] w-[calc(100%-1rem)] max-w-none overflow-y-auto p-5 sm:w-[92vw] sm:max-w-6xl sm:p-6">
          <DialogHeader>
            <DialogTitle className="pr-8 text-lg leading-tight">
              Editar variação: {variant.name}
              <span className="mt-1 block text-sm font-normal text-muted-foreground">
                Produto: {productName}
              </span>
            </DialogTitle>
          </DialogHeader>
          <Tabs defaultValue="details" className="w-full">
            <TabsList variant="line" className="w-full justify-start">
              <TabsTrigger value="details">Dados da variação</TabsTrigger>
              <TabsTrigger value="images">Imagens</TabsTrigger>
            </TabsList>
            <TabsContent value="details" className="pt-5">
              <VariantRow
                variant={variant}
                pending={pending}
                onSave={async (data) => {
                  await onSave(data)
                  setOpen(false)
                }}
                onDelete={onDelete}
              />
            </TabsContent>
            <TabsContent value="images" className="pt-5">
              <AdminProductGallery
                productId={productId}
                productName={productName}
                variant={variant}
                onChange={onChange}
              />
            </TabsContent>
          </Tabs>
        </DialogContent>
      </Dialog>
    </div>
  )
}

function VariantRow({
  variant,
  pending,
  onSave,
  onDelete,
}: {
  variant: ProductVariant
  pending: boolean
  onSave: (data: Record<string, unknown>) => Promise<void>
  onDelete: () => void
}) {
  const [name, setName] = useState(variant.name)
  const [sku, setSku] = useState(variant.sku ?? "")
  const [price, setPrice] = useState(Number(variant.price ?? 0))
  const [discountType, setDiscountType] = useState<"PERCENTAGE" | "FIXED">(
    variant.discountType ?? "PERCENTAGE"
  )
  const [discount, setDiscount] = useState(Number(variant.discount ?? 0))
  const [status, setStatus] = useState(
    variant.status === "ARCHIVED" || variant.isActive === false
      ? "ARCHIVED"
      : "ACTIVE"
  )
  return (
    <div className="grid min-w-0 gap-4 border-t border-border/60 pt-4 sm:grid-cols-2">
      <FieldLabel label="Nome">
        <Input
          value={name}
          onChange={(event) => setName(event.target.value)}
          className="h-10 min-w-0 bg-background"
          aria-label={`Nome da variação ${variant.name}`}
        />
      </FieldLabel>
      <FieldLabel label="SKU">
        <Input
          value={sku}
          onChange={(event) => setSku(event.target.value)}
          className="h-10 min-w-0 bg-background"
          aria-label={`SKU da variação ${variant.name}`}
        />
      </FieldLabel>
      <FieldLabel label="Preço">
        <MoneyInput
          value={price}
          onChange={setPrice}
          className="h-10 min-w-0 bg-background"
        />
      </FieldLabel>
      <FieldLabel label="Tipo de desconto">
        <Select
          value={discountType}
          onValueChange={(value) =>
            setDiscountType((value ?? "PERCENTAGE") as "PERCENTAGE" | "FIXED")
          }
        >
          <SelectTrigger className="h-10 min-w-0 bg-background">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="PERCENTAGE">Percentual</SelectItem>
            <SelectItem value="FIXED">Valor fixo</SelectItem>
          </SelectContent>
        </Select>
      </FieldLabel>
      <FieldLabel label="Desconto">
        {discountType === "FIXED" ? (
          <MoneyInput
            value={discount}
            onChange={setDiscount}
            className="h-10 min-w-0 bg-background"
          />
        ) : (
          <Input
            type="text"
            inputMode="decimal"
            value={discount}
            onChange={(event) =>
              setDiscount(Number(event.target.value.replace(",", ".")) || 0)
            }
            placeholder="Ex.: 10"
            className="h-10 min-w-0 bg-background"
          />
        )}
      </FieldLabel>
      <FieldLabel label="Status">
        <Select
          value={status}
          onValueChange={(value) => setStatus(value ?? "ACTIVE")}
        >
          <SelectTrigger className="h-10 min-w-0 bg-background">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ACTIVE">Ativa</SelectItem>
            <SelectItem value="ARCHIVED">Inativa</SelectItem>
          </SelectContent>
        </Select>
      </FieldLabel>
      <div className="flex flex-wrap gap-2 sm:col-span-2">
        <Button
          type="button"
          size="sm"
          disabled={pending}
          onClick={() =>
            void onSave({
              name: name.trim(),
              sku: sku.trim() || undefined,
              price,
              status,
              discount,
              discountType,
            })
          }
        >
          Salvar
        </Button>
        <Button
          type="button"
          size="sm"
          variant="destructive"
          disabled={pending}
          onClick={onDelete}
        >
          Excluir
        </Button>
      </div>
    </div>
  )
}

function FieldLabel({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <label className="grid min-w-0 gap-1.5 text-xs font-semibold text-muted-foreground">
      {label}
      {children}
    </label>
  )
}
