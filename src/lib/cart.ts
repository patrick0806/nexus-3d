import { CartItem } from "@/types/cart"

export const CART_STORAGE_KEY = "geeknizado.cart"

export function readCart(): CartItem[] {
    if (typeof window === "undefined") return []
    try {
        return JSON.parse(
            window.localStorage.getItem(CART_STORAGE_KEY) ?? "[]"
        ) as CartItem[]
    } catch {
        return []
    }
}