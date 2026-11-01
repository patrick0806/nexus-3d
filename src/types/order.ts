export type OrderItem = {
    id?: string
    productId: string
    variantId: string | null
    productName: string
    productSku?: string
    productNameSnapshot?: string
    variantNameSnapshot?: string
    skuSnapshot?: string
    quantity: number
    unitPrice: number
    totalPrice: number
    attributes?: Record<string, string>
}

export type Order = {
    id: string
    orderNumber: string
    userId?: string
    status: string
    paymentStatus?: string
    paymentMethod?: string
    payment?: {
        provider?: string
        method?: string
        status?: string
        amount?: number | string
        pix?: {
            encodedImage?: string | null
            payload?: string | null
            expirationDate?: string | null
        } | null
        boleto?: {
            barcode?: string | null
            digitableLine?: string | null
            url?: string | null
            dueDate?: string | null
        } | null
    } | null
    paymentAction?: {
        pix?: { encodedImage?: string | null; payload?: string | null } | null
        boleto?: {
            barcode?: string | null
            digitableLine?: string | null
            url?: string | null
            dueDate?: string | null
        } | null
    } | null
    customerName?: string
    customerCpf?: string
    customerEmail?: string
    customerPhone?: string
    user?: {
        name?: string | null
        email?: string | null
    } | null
    address?: {
        zipCode?: string
        street?: string
        number?: string
        complement?: string | null
        neighborhood?: string
        city?: string
        state?: string
    }
    subtotal: number | string
    discountAmount: number | string
    shippingAmount: number | string
    shippingMethod?: string | null
    trackingCode?: string | null
    melhorEnvioOrderId?: string | number | null
    melhorEnvioStatus?: string | null
    melhorEnvioData?: Record<string, unknown> | null
    total?: number | string
    totalAmount?: number | string
    couponCode?: string | null
    couponDiscountAmount?: number | string | null
    shippingAddressSnapshot?: {
        zipCode?: string
        street?: string
        number?: string
        complement?: string | null
        neighborhood?: string
        city?: string
        state?: string
        recipientName?: string
    } | null
    asaasPaymentId?: string | null
    asaasPaymentUrl?: string | null
    items: OrderItem[]
    createdAt: string
}
