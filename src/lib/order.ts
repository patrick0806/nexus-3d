export type AccountOrderItem = {
    name: string
    quantity: number
    unitPrice: number
    imageUrl?: string | null
}
export type AccountOrder = {
    orderNumber: string
    createdAt: string
    status: string
    total: number
    items: AccountOrderItem[]
}

const STORAGE_KEY = "geeknizado.order-history"

export function readOrderHistory(): AccountOrder[] {
    if (typeof window === "undefined") return []
    try {
        return JSON.parse(
            window.localStorage.getItem(STORAGE_KEY) ?? "[]"
        ) as AccountOrder[]
    } catch {
        return []
    }
}

export function saveOrderHistory(order: AccountOrder) {
    if (typeof window === "undefined") return
    const current = readOrderHistory().filter(
        (item) => item.orderNumber !== order.orderNumber
    )
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify([order, ...current]))
}
