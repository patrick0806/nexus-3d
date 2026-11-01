"use client"
import { RiArrowRightLine, RiBox3Line } from "@remixicon/react"
import Link from "next/link"
import Image from "next/image"
import { useState } from "react"

import type { Product } from "@/types/product"
import { AddToCartButton } from "@/components/add-to-cart-button"
import { formatMoney, getProductPricing } from "@/lib/pricing"

export function ProductCard({ product }: { product: Product }) {
  const variants = (product.variants ?? []).filter(
    (v) => v.isActive !== false && v.status !== "ARCHIVED"
  )
  const [selectedId, setSelectedId] = useState(
    variants.length === 1
      ? (variants.find((v) => v.price !== null)?.id ?? "")
      : ""
  )
  const selected = variants.find((v) => v.id === selectedId)
  const image =
    selected?.images?.[0] ??
    product.images?.find((item) => item.variantId === selected?.id) ??
    product.images?.[0]
  const firstSellableVariant = (product.variants ?? []).find(
    (variant) =>
      variant.isActive !== false &&
      variant.status !== "ARCHIVED" &&
      variant.price !== null
  )
  const productPrice =
    product.price == null || !Number.isFinite(Number(product.price))
      ? (firstSellableVariant?.price ?? null)
      : product.price
  const pricing = selected
    ? getProductPricing(product, selected)
    : getProductPricing({
      ...product,
      price: productPrice ?? Number.NaN,
    })

  return (
    <article className="group overflow-hidden rounded-2xl border border-border/80 bg-card transition-colors hover:border-primary/50">
      <Link href={`/produtos/${product.slug}`} className="block">
        <div className="relative grid aspect-4/3 place-items-center overflow-hidden bg-secondary/60">
          {image ? (
            <Image
              src={image.url}
              alt={image.altText ?? product.name}
              fill
              unoptimized
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <RiBox3Line className="size-20 text-primary/50 transition-transform duration-500 group-hover:scale-110" />
          )}
          {pricing.hasDiscount && (
            <span className="absolute top-3 left-3 rounded-full bg-accent px-2.5 py-1 text-[10px] font-bold text-accent-foreground">
              {pricing.discountLabel}
            </span>
          )}
        </div>
        <div className="p-5">
          <p className="text-[10px] font-bold tracking-[.18em] text-primary uppercase">
            Geeknizado
          </p>
          <h2 className="mt-2 text-xl">{product.name}</h2>
          <div className="mt-5 flex items-center justify-between gap-3">
            <span className="flex flex-col">
              <span className="font-display text-lg text-primary">
                {formatMoney(pricing.finalPrice)}
              </span>
              {pricing.hasDiscount && (
                <span className="text-xs text-muted-foreground line-through">
                  {formatMoney(pricing.originalPrice)}
                </span>
              )}
            </span>
            <span className="text-xs text-muted-foreground transition-colors group-hover:text-primary">
              Ver peça <RiArrowRightLine className="ml-1 inline size-4" />
            </span>
          </div>
        </div>
      </Link>
      <div className="px-5 pb-5">
        <AddToCartButton
          product={product}
          compact
          selectedVariantId={selectedId}
          onVariantChange={setSelectedId}
        />
      </div>
    </article>
  )
}
