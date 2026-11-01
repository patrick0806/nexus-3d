import { apiRequest } from "@/lib/api"
import type { ShippingQuote } from "@/types/shipping"

type QuoteShippingParams = {
    zipCode: string
    items: Array<{
        variantId: string | null
        quantity: number
    }>
}

export async function quoteShipping({
    zipCode,
    items,
}: QuoteShippingParams): Promise<ShippingQuote[]> {
    const response = await apiRequest<ShippingQuote[] | ShippingQuote>({
        method: "POST",
        url: "/v1/shipping/quote",
        data: {
            zipCode,
            items,
        },
    })

    const options = Array.isArray(response) ? response : [response]

    return options.filter(
        (option) => option.amount != null || !!option.method
    )
}