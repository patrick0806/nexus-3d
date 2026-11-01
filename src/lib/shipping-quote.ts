import { ShippingQuote, StoredShippingQuote } from "@/types/shipping";

export const SHIPPING_QUOTE_STORAGE_KEY = "geeknizado.shipping-quote"

export function shippingItemsSignature(
    items: Array<{ variantId: string | null; quantity: number }>
) {
    return JSON.stringify(
        items.map(({ variantId, quantity }) => ({ variantId, quantity }))
    )
}

export function readStoredShippingQuote(): StoredShippingQuote | null {
    if (typeof window === "undefined") return null
    try {
        const value = JSON.parse(
            window.localStorage.getItem(SHIPPING_QUOTE_STORAGE_KEY) ?? "null"
        ) as StoredShippingQuote | null
        return value?.options?.length ? value : null
    } catch {
        return null
    }
}

export function saveStoredShippingQuote(quote: StoredShippingQuote) {
    if (typeof window !== "undefined")
        window.localStorage.setItem(
            SHIPPING_QUOTE_STORAGE_KEY,
            JSON.stringify(quote)
        )
}

export function quoteAmount(quote: ShippingQuote | undefined) {
    return Number(quote?.amount ?? quote?.price ?? quote?.value ?? 0)
}

export function quoteMethod(quote: ShippingQuote | undefined) {
    return quote?.method ?? quote?.name ?? quote?.id ?? null
}