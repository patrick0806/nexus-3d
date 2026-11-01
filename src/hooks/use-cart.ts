import { CartContext } from "@/providers/cart-provider"
import { useContext } from "react"

export function useCart() {
    const context = useContext(CartContext)
    if (!context) throw new Error("useCart precisa estar dentro de CartProvider")
    return context
}
