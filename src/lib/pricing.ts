import type { Product, ProductVariant } from "@/types/product"

const toAmount = (value: unknown) => {
    const amount = typeof value === "number" ? value : Number(value)
    return Number.isFinite(amount) ? amount : null
}

function getPricing(
    basePriceValue: unknown,
    discountValueValue: unknown,
    discountType: "PERCENTAGE" | "FIXED" | null | undefined
) {
    const basePrice = toAmount(basePriceValue)
    const discountValue = toAmount(discountValueValue) ?? 0
    if (basePrice === null)
        return {
            originalPrice: null,
            finalPrice: null,
            hasDiscount: false,
            discountLabel: "",
        }
    const hasDiscount = discountValue > 0
    if (!hasDiscount)
        return {
            originalPrice: basePrice,
            finalPrice: basePrice,
            hasDiscount: false,
            discountLabel: "",
        }

    const discount =
        discountType === "PERCENTAGE"
            ? basePrice * (discountValue / 100)
            : discountValue
    const finalPrice = Math.max(0, Number((basePrice - discount).toFixed(2)))
    const discountLabel =
        discountType === "PERCENTAGE"
            ? `${discountValue}% OFF`
            : `${formatMoney(discount)} OFF`
    return {
        originalPrice: basePrice,
        finalPrice,
        hasDiscount: true,
        discountLabel,
    }
}

export function getVariantPricing(variant: ProductVariant) {
    return getPricing(
        variant.price,
        variant.discount,
        variant.discountType ?? "PERCENTAGE"
    )
}

export function getProductPricing(
    product: Pick<
        Product,
        "price" | "discountType" | "discountValue" | "discount" | "variants"
    >,
    selectedVariant?: ProductVariant
) {
    if (selectedVariant) return getVariantPricing(selectedVariant)
    const basePrice =
        toAmount(product.price) ??
        product.variants
            ?.map((variant) => toAmount(variant.price))
            .find((price): price is number => price !== null) ??
        null
    return getPricing(
        basePrice,
        product.discountValue ?? product.discount,
        product.discountType
    )
}

export function formatMoney(value: number | string | null | undefined) {
    const amount = toAmount(value)
    return amount === null
        ? "Preço indisponível"
        : `R$ ${amount.toFixed(2).replace(".", ",")}`
}
