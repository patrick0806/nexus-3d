"use client"
import { useState } from "react"
import { useCart } from "@/hooks/use-cart"
import { toast } from "@/components/ui/toast"
import type { Product } from "@/types/product"
import { getProductPricing, getVariantPricing } from "@/lib/pricing"
import { trackUsageEvent } from "@/lib/telemetry"

export function AddToCartButton({
  product,
  compact = false,
  selectedVariantId: controlledId,
  onVariantChange,
}: {
  product: Product
  compact?: boolean
  selectedVariantId?: string | null
  onVariantChange?: (id: string) => void
}) {
  const { addItem } = useCart()
  const [added, setAdded] = useState(false)
  const pricing = getProductPricing(product)
  const variants = (product.variants ?? []).filter(
    (v) => v.isActive !== false && v.status !== "ARCHIVED"
  )
  const [internalId, setInternalId] = useState(
    variants.find((v) => v.price !== null)?.id ?? ""
  )
  const selectedId =
    controlledId ?? (variants.length === 1 ? variants[0].id : internalId)
  const selected = variants.find((v) => v.id === selectedId)
  const selectedPricing = selected
    ? getVariantPricing(selected)
    : pricing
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
      {variants.length > 1 && (
        <label className="grid gap-2 text-xs font-bold tracking-wider text-muted-foreground uppercase">
          Variação
          <select
            aria-label="Variação"
            value={selectedId ?? ""}
            onChange={(e) => choose(e.target.value)}
            className="h-11 rounded-lg border border-border bg-background px-3 text-sm font-normal normal-case outline-none focus:border-primary"
          >
            <option value="">Selecione uma variação</option>
            {variants.map((variant) => (
              <option
                key={variant.id}
                value={variant.id}
                disabled={variant.price === null}
              >
                {variant.name}
                {variant.price === null
                  ? " — sem preço"
                  : ` — R$ ${Number(variant.price).toFixed(2).replace(".", ",")}`}
              </option>
            ))}
          </select>
        </label>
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
            : "rounded-lg bg-primary px-6 py-3 text-sm font-bold text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        }
      >
        {added ? "Adicionado ✓" : "Adicionar ao carrinho"}
      </button>
    </div>
  )
}
