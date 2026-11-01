"use client"

import {
    RiArrowLeftSLine,
    RiArrowRightSLine,
    RiBox3Line,
} from "@remixicon/react"
import { useState } from "react"
import Image from "next/image"
import type { Product } from "@/types/product"
import { AddToCartButton } from "@/components/add-to-cart-button"
import { ShippingQuoteWidget } from "@/components/cart/shipping-quote-widget"
import { formatMoney, getProductPricing } from "@/lib/pricing"

export function ProductDetails({ product }: { product: Product }) {
    const variants = product.variants ?? []
    const [variantId, setVariantId] = useState(
        variants.length === 1
            ? (variants.find((v) => v.price !== null)?.id ?? "")
            : ""
    )
    const selected = variants.find((v) => v.id === variantId)
    const images = selected?.images?.length
        ? selected.images
        : product.images.filter((image) => image.variantId === variantId)
    const [imageIndex, setImageIndex] = useState(0)
    const image = images[imageIndex] ?? images[0]
    const pricing = selected
        ? getProductPricing(product, selected)
        : getProductPricing(product)
    const price = pricing.finalPrice
    const chooseVariant = (id: string) => {
        setVariantId(id)
        setImageIndex(0)
    }
    return (
        <div className="mt-8 grid gap-10 lg:grid-cols-2">
            <div>
                <div className="relative grid aspect-square place-items-center overflow-hidden rounded-3xl border border-border bg-card">
                    {image ? (
                        <Image
                            src={image.url}
                            alt={image.altText ?? product.name}
                            fill
                            unoptimized
                            sizes="(max-width: 1024px) 100vw, 50vw"
                            className="object-cover"
                            priority
                        />
                    ) : (
                        <RiBox3Line className="size-40 text-primary/50" />
                    )}
                </div>
                <div className="mt-3 flex min-h-16 items-center gap-2">
                    <button
                        type="button"
                        aria-label="Imagem anterior"
                        disabled={images.length < 2}
                        onClick={() =>
                            setImageIndex(
                                (index) => (index - 1 + images.length) % images.length
                            )
                        }
                        className="rounded-full border border-border p-2 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                        <RiArrowLeftSLine />
                    </button>
                    <div className="flex min-w-0 flex-1 gap-2 overflow-x-auto">
                        {images.length ? (
                            images.map((item, index) => (
                                <button
                                    type="button"
                                    key={item.id ?? item.url}
                                    onClick={() => setImageIndex(index)}
                                    className={`relative size-16 shrink-0 overflow-hidden rounded-lg border ${index === imageIndex ? "border-primary" : "border-border"}`}
                                >
                                    <Image
                                        src={item.url}
                                        alt={`${product.name} — imagem ${index + 1}`}
                                        fill
                                        unoptimized
                                        sizes="64px"
                                        className="object-cover"
                                    />
                                </button>
                            ))
                        ) : (
                            <div className="grid size-16 shrink-0 place-items-center rounded-lg border border-dashed border-border text-[10px] text-muted-foreground">
                                Sem imagem
                            </div>
                        )}
                    </div>
                    <button
                        type="button"
                        aria-label="Próxima imagem"
                        disabled={images.length < 2}
                        onClick={() =>
                            setImageIndex((index) => (index + 1) % images.length)
                        }
                        className="rounded-full border border-border p-2 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                        <RiArrowRightSLine />
                    </button>
                </div>
            </div>
            <div className="flex flex-col justify-center">
                <p className="text-[10px] font-bold tracking-[.22em] text-primary uppercase">
                    Objeto Geeknizado
                </p>
                <h1 className="mt-3 text-4xl sm:text-5xl">{product.name}</h1>
                <div className="mt-5">
                    <p className="text-3xl font-semibold">{formatMoney(price)}</p>
                    {pricing.hasDiscount && (
                        <>
                            <p className="mt-1 text-sm text-muted-foreground line-through">
                                {formatMoney(pricing.originalPrice)}
                            </p>
                            <span className="mt-2 inline-flex rounded-full bg-accent px-2.5 py-1 text-xs font-bold text-accent-foreground">
                                {pricing.discountLabel}
                            </span>
                        </>
                    )}
                </div>
                <p className="mt-6 text-sm leading-7 whitespace-pre-line text-muted-foreground">
                    {product.description ||
                        `Peça impressa em 3D para transformar seu espaço. Cada detalhe foi pensado para acompanhar sua mesa, sua coleção e suas histórias.`}
                </p>
                <AddToCartButton
                    product={product}
                    selectedVariantId={variantId}
                    onVariantChange={chooseVariant}
                />
                <ShippingQuoteWidget
                    scope="product"
                    items={[{ variantId: selected?.id ?? null, quantity: 1 }]}
                />
            </div>
        </div>
    )
}
