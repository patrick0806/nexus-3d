"use client"

import Link from "next/link"
import { useState } from "react"

import { useCart } from "@/hooks/use-cart"
import { CouponForm } from "@/components/cart/coupon-form"
import { ShippingQuoteWidget } from "@/components/cart/shipping-quote-widget"
import { formatMoney } from "@/lib/pricing"
import { quoteAmount } from "@/lib/shipping-quote"
import { ShippingQuote } from "@/types/shipping"

const money = (value: number | string | null | undefined) => formatMoney(value)

export function CartView() {
    const { items, subtotal, discount, total, updateQuantity, removeItem } =
        useCart()
    const [shipping, setShipping] = useState<ShippingQuote | null>(null)
    if (!items.length)
        return (
            <div className="grid min-h-[50vh] place-items-center py-16 text-center">
                <div>
                    <p className="text-5xl">◌</p>
                    <h1 className="mt-5 text-3xl">Seu carrinho está vazio</h1>
                    <p className="mt-3 text-sm text-muted-foreground">
                        Encontre uma peça para começar a montar seu universo.
                    </p>
                    <Link
                        href="/produtos"
                        className="mt-7 inline-flex rounded-lg bg-primary px-5 py-3 text-sm font-bold text-primary-foreground"
                    >
                        Explorar produtos
                    </Link>
                </div>
            </div>
        )

    return (
        <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
            <div className="grid gap-3">
                {items.map((item) => (
                    <article
                        key={`${item.productId}-${item.variantId}`}
                        className="flex gap-4 rounded-xl border border-border bg-card p-4"
                    >
                        <div className="grid size-24 shrink-0 place-items-center overflow-hidden rounded-lg bg-secondary">
                            {item.imageUrl ? (
                                <img
                                    src={item.imageUrl}
                                    alt=""
                                    className="size-full object-cover"
                                />
                            ) : (
                                <span className="text-primary">◈</span>
                            )}
                        </div>
                        <div className="min-w-0 flex-1">
                            <Link
                                href={`/produtos/${item.slug}`}
                                className="font-display text-lg hover:text-primary"
                            >
                                {item.name}
                            </Link>
                            {item.variantName && (
                                <p className="mt-1 text-xs text-muted-foreground">
                                    Variação: {item.variantName}
                                </p>
                            )}
                            <p className="mt-1 text-sm text-muted-foreground">
                                {item.discountLabel && (
                                    <span className="mr-2 rounded bg-accent/20 px-1.5 py-0.5 text-xs font-bold text-accent-foreground">
                                        {item.discountLabel}
                                    </span>
                                )}
                                <span className={item.originalPrice ? "text-primary" : ""}>
                                    {money(item.price)} cada
                                </span>
                                {item.originalPrice && (
                                    <span className="ml-2 text-xs line-through">
                                        {money(item.originalPrice)} cada
                                    </span>
                                )}
                            </p>
                            <div className="mt-3 flex flex-wrap items-center gap-3">
                                <span className="text-xs text-muted-foreground">
                                    Quantidade
                                </span>
                                <div className="flex h-9 items-center overflow-hidden rounded-lg border border-border bg-background">
                                    <button
                                        type="button"
                                        aria-label={`Diminuir quantidade de ${item.name}`}
                                        disabled={item.quantity <= 1}
                                        onClick={() =>
                                            updateQuantity(
                                                item.productId,
                                                item.variantId,
                                                item.quantity - 1
                                            )
                                        }
                                        className="grid h-full w-9 place-items-center text-lg text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground disabled:cursor-not-allowed disabled:opacity-30"
                                    >
                                        −
                                    </button>
                                    <input
                                        aria-label={`Quantidade de ${item.name}`}
                                        type="number"
                                        min="1"
                                        value={item.quantity}
                                        onChange={(event) =>
                                            updateQuantity(
                                                item.productId,
                                                item.variantId,
                                                Number(event.target.value) || 1
                                            )
                                        }
                                        className="h-full w-12 border-x border-border bg-transparent text-center text-sm outline-none"
                                    />
                                    <button
                                        type="button"
                                        aria-label={`Aumentar quantidade de ${item.name}`}
                                        onClick={() =>
                                            updateQuantity(
                                                item.productId,
                                                item.variantId,
                                                item.quantity + 1
                                            )
                                        }
                                        className="grid h-full w-9 place-items-center text-lg text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                                    >
                                        +
                                    </button>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => removeItem(item.productId, item.variantId)}
                                    className="text-xs text-destructive hover:underline"
                                >
                                    Remover
                                </button>
                            </div>
                        </div>
                        <strong className="font-display text-primary">
                            {money(item.price * item.quantity)}
                        </strong>
                    </article>
                ))}
            </div>
            <aside className="h-fit rounded-2xl border border-border bg-card p-6">
                <p className="text-xs font-bold tracking-widest text-primary uppercase">
                    Resumo
                </p>
                <div className="mt-6 flex justify-between text-sm">
                    <span className="text-muted-foreground">Subtotal</span>
                    <strong>{money(subtotal)}</strong>
                </div>
                <div className="mt-5">
                    <CouponForm />
                </div>
                <ShippingQuoteWidget
                    scope="cart"
                    compact
                    onSelectionChange={setShipping}
                    items={items.map((item) => ({
                        variantId: item.variantId,
                        quantity: item.quantity,
                    }))}
                />
                {discount > 0 && (
                    <div className="mt-3 flex justify-between text-sm text-success">
                        <span>Desconto</span>
                        <strong>- {money(discount)}</strong>
                    </div>
                )}
                {shipping && (
                    <div className="mt-3 flex justify-between text-sm">
                        <span className="text-muted-foreground">Frete</span>
                        <strong>{money(quoteAmount(shipping))}</strong>
                    </div>
                )}
                <div className="mt-4 flex justify-between border-t border-border pt-4 text-lg">
                    <span>Total</span>
                    <strong>{money(total + quoteAmount(shipping ?? undefined))}</strong>
                </div>
                <p className="mt-3 text-xs leading-5 text-muted-foreground">
                    O frete é calculado automaticamente quando o CEP for informado no
                    checkout.
                </p>
                <Link
                    href="/checkout"
                    className="mt-6 flex justify-center rounded-lg bg-primary px-5 py-3 text-sm font-bold text-primary-foreground"
                >
                    Continuar para checkout
                </Link>
            </aside>
        </div>
    )
}
