export type CartItem = {
    productId: string
    variantId: string | null
    variantName?: string
    name: string
    slug: string
    price: number
    originalPrice?: number
    discountLabel?: string
    imageUrl?: string | null
    quantity: number
}