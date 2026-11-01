export type ShippingQuote = {
    method?: string
    amount?: number | string
    estimatedDays?: number | string | null
    destinationZipCode?: string
    providerServiceId?: number | string
    id?: string
    name?: string
    price?: number | string
    value?: number | string
}

export type StoredShippingQuote = {
    zipCode: string
    itemsSignature: string
    scope: "product" | "cart"
    options: ShippingQuote[]
    selectedMethod: string | null
    savedAt: string
}