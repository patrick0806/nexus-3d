"use client"
import { useState } from "react"
import { useCart } from "@/hooks/use-cart"
import { toast } from "@/components/ui/toast"
import type { Product } from "@/types/product"
import {
  formatMoney,
  getProductPricing,
  getVariantPricing,
} from "@/lib/pricing"
import { trackUsageEvent } from "@/lib/telemetry"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

type ProductVariantSelectorProps = {
  product: Product
  selectedVariantId?: string | null
  onVariantChange?: (id: string) => void
}

export function ProductVariantSelector({
  product,
  selectedVariantId,
  onVariantChange,
}: ProductVariantSelectorProps) {
  const variants = (product.variants ?? []).filter(
    (v) => v.isActive !== false && v.status !== "ARCHIVED"
  )

  if (variants.length <= 1) return null

  return (
    <label className="grid gap-2 text-xs font-bold tracking-wider text-muted-foreground uppercase">
      Variação
      <Select
        value={selectedVariantId ?? ""}
        onValueChange={(value) => onVariantChange?.(value ?? "")}
        items={variants.map((variant) => ({
          value: variant.id,
          label: variant.name,
        }))}
      >
        <SelectTrigger aria-label="Variação" className="h-12 bg-background">
          <SelectValue placeholder="Selecione uma variação" />
        </SelectTrigger>
        <SelectContent>
          {variants.map((variant) => (
            <SelectItem
              key={variant.id}
              value={variant.id}
              disabled={variant.price === null}
            >
              <VariantOption variant={variant} />
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </label>
  )
}

export function AddToCartButton({
  product,
  compact = false,
  selectedVariantId: controlledId,
  onVariantChange,
  showVariantSelector = true,
}: {
  product: Product
  compact?: boolean
  selectedVariantId?: string | null
  onVariantChange?: (id: string) => void
  showVariantSelector?: boolean
}) {
  const { addItem } = useCart()
  const [added, setAdded] = useState(false)
  const pricing = getProductPricing(product)
  const variants = (product.variants ?? []).filter(
    (v) => v.isActive !== false && v.status !== "ARCHIVED"
  )
  const [internalId, setInternalId] = useState(variants[0]?.id ?? "")
  const selectedId =
    controlledId ?? (variants.length === 1 ? variants[0].id : internalId)
  const selected = variants.find((v) => v.id === selectedId)
  const selectedPricing = selected ? getVariantPricing(selected) : pricing
  const finalPrice = selectedPricing.finalPrice ?? 0
  const canAdd =
    (!variants.length && pricing.finalPrice !== null) ||
    (!!selected && selected.price !== null)
  const imageUrl =
    selected?.images?.[0]?.url ??
    product.images?.find((image) => image.variantId === selected?.id)?.url ??
    product.images?.[0]?.url ??
    null
  const choose = (id: string) => {
    setInternalId(id)
    onVariantChange?.(id)
  }
  return (
    <div className={compact ? "grid gap-2" : "mt-8 grid gap-3"}>
      {showVariantSelector && (
        <ProductVariantSelector
          product={product}
          selectedVariantId={selectedId}
          onVariantChange={choose}
        />
      )}
      <button
        type="button"
        disabled={!canAdd}
        onClick={() => {
          addItem({
            productId: product.id,
            variantId: selected?.id ?? null,
            variantName: selected?.name,
            name: product.name,
            slug: product.slug,
            price: finalPrice,
            originalPrice: selectedPricing.hasDiscount
              ? (selectedPricing.originalPrice ?? undefined)
              : undefined,
            discountLabel: selectedPricing.hasDiscount
              ? selectedPricing.discountLabel
              : undefined,
            imageUrl,
          })
          trackUsageEvent("cart_item_added", {
            product_slug: product.slug,
            has_variant: Boolean(selected),
          })
          toast.add({
            title: "Produto adicionado ao carrinho",
            description: `${product.name}${selected ? ` — ${selected.name}` : ""} foi adicionado ao carrinho com sucesso.`,
          })
          setAdded(true)
          window.setTimeout(() => setAdded(false), 1800)
        }}
        className={
          compact
            ? "rounded-lg border border-primary/40 px-3 py-2 text-xs font-bold text-primary transition-colors hover:bg-primary/10 disabled:cursor-not-allowed disabled:opacity-50"
            : "sticky bottom-4 z-10 rounded-lg bg-primary px-6 py-3.5 text-sm font-bold text-primary-foreground shadow-[0_8px_24px_-10px_var(--primary)] transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50 lg:static lg:shadow-none"
        }
      >
        {added ? "Adicionado ✓" : "Adicionar ao carrinho"}
      </button>
    </div>
  )
}

function VariantOption({ variant }: { variant: Product["variants"][number] }) {
  const pricing = getVariantPricing(variant)
  return (
    <span className="flex min-w-0 flex-1 items-center justify-between gap-3">
      <span className="truncate">{variant.name}</span>
      <span className="flex shrink-0 items-center gap-2 font-normal">
        {pricing.hasDiscount ? (
          <>
            <span className="text-xs text-muted-foreground line-through">
              {formatMoney(pricing.originalPrice)}
            </span>
            <span className="font-semibold text-primary">
              {formatMoney(pricing.finalPrice)}
            </span>
            <span className="rounded-full bg-accent px-1.5 py-0.5 text-[10px] font-bold text-accent-foreground">
              {pricing.discountLabel}
            </span>
          </>
        ) : (
          <span>
            {variant.price === null
              ? "Sem preço"
              : formatMoney(pricing.finalPrice)}
          </span>
        )}
      </span>
    </span>
  )
}
