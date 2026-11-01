"use client"

import { createContext, useContext, useEffect, useMemo, useState } from "react"

import { CART_STORAGE_KEY, readCart } from "@/lib/cart"
import { apiRequest } from "@/lib/api"
import { getProductPricing, getVariantPricing } from "@/lib/pricing"
import type { AppliedCoupon } from "@/types/coupon"
import { CartItem } from "@/types/cart"
import { Product } from "@/types/product"

type CartContextValue = {
    items: CartItem[]
    count: number
    subtotal: number
    coupon: AppliedCoupon | null
    discount: number
    total: number
    applyCoupon: (coupon: AppliedCoupon) => void
    removeCoupon: () => void
    addItem: (item: Omit<CartItem, "quantity">, quantity?: number) => void
    updateQuantity: (
        productId: string,
        variantId: string | null,
        quantity: number
    ) => void
    removeItem: (productId: string, variantId: string | null) => void
    clear: () => void
}

export const CartContext = createContext<CartContextValue | null>(null)

export function CartProvider({ children }: { children: React.ReactNode }) {
    const [items, setItems] = useState<CartItem[]>([])
    const [coupon, setCoupon] = useState<AppliedCoupon | null>(null)
    const [hydrated, setHydrated] = useState(false)

    useEffect(() => {
        const timer = window.setTimeout(() => {
            const stored = readCart()
            setItems(stored)
            try {
                const savedCoupon = window.localStorage.getItem("nexus3d.coupon")
                if (savedCoupon) setCoupon(JSON.parse(savedCoupon) as AppliedCoupon)
            } catch {
                setCoupon(null)
            }
            setHydrated(true)
            if (stored.length) {
                Promise.all(
                    stored.map(async (item) => {
                        try {
                            const product = await apiRequest<Product>({
                                method: "GET",
                                url: `/products/${item.slug}`,
                            })
                            const variant = item.variantId
                                ? (product.variants ?? []).find(
                                    (entry) => entry.id === item.variantId
                                )
                                : null
                            const pricing = getProductPricing(product)
                            const variantPricing = variant
                                ? getVariantPricing(variant)
                                : null
                            const imageUrl = product.images?.[0]?.url ?? item.imageUrl
                            return variant
                                ? {
                                    ...item,
                                    variantName: variant.name,
                                    price: variantPricing?.finalPrice ?? item.price,
                                    originalPrice: variantPricing?.hasDiscount
                                        ? (variantPricing.originalPrice ?? undefined)
                                        : undefined,
                                    discountLabel: variantPricing?.hasDiscount
                                        ? variantPricing.discountLabel
                                        : undefined,
                                    imageUrl,
                                }
                                : {
                                    ...item,
                                    price: pricing.finalPrice ?? item.price,
                                    originalPrice: pricing.hasDiscount
                                        ? (pricing.originalPrice ?? undefined)
                                        : undefined,
                                    discountLabel: pricing.hasDiscount
                                        ? pricing.discountLabel
                                        : undefined,
                                    imageUrl,
                                }
                        } catch {
                            return item
                        }
                    })
                ).then((freshItems) => setItems(freshItems))
            }
        }, 0)
        return () => window.clearTimeout(timer)
    }, [])
    useEffect(() => {
        if (hydrated)
            window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items))
    }, [items, hydrated])
    useEffect(() => {
        if (hydrated) {
            if (coupon)
                window.localStorage.setItem("nexus3d.coupon", JSON.stringify(coupon))
            else window.localStorage.removeItem("nexus3d.coupon")
        }
    }, [coupon, hydrated])

    const subtotal = items.reduce(
        (total, item) => total + item.price * item.quantity,
        0
    )
    const discount = Math.min(subtotal, Math.max(0, coupon?.discountAmount ?? 0))
    const value = useMemo<CartContextValue>(
        () => ({
            items,
            count: items.reduce((total, item) => total + item.quantity, 0),
            subtotal,
            coupon,
            discount,
            total: Math.max(0, subtotal - discount),
            applyCoupon: (nextCoupon) => setCoupon(nextCoupon),
            removeCoupon: () => setCoupon(null),
            addItem: (item, quantity = 1) =>
                setItems((current) => {
                    const index = current.findIndex(
                        (entry) =>
                            entry.productId === item.productId &&
                            entry.variantId === item.variantId
                    )
                    if (index === -1) return [...current, { ...item, quantity }]
                    return current.map((entry, position) =>
                        position === index
                            ? { ...entry, ...item, quantity: entry.quantity + quantity }
                            : entry
                    )
                }),
            updateQuantity: (productId, variantId, quantity) =>
                setItems((current) =>
                    quantity <= 0
                        ? current.filter(
                            (item) =>
                                !(
                                    item.productId === productId && item.variantId === variantId
                                )
                        )
                        : current.map((item) =>
                            item.productId === productId && item.variantId === variantId
                                ? { ...item, quantity }
                                : item
                        )
                ),
            removeItem: (productId, variantId) =>
                setItems((current) =>
                    current.filter(
                        (item) =>
                            !(item.productId === productId && item.variantId === variantId)
                    )
                ),
            clear: () => {
                setItems([])
                setCoupon(null)
            },
        }),
        [items, coupon, discount, subtotal]
    )

    return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}