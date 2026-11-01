import { apiRequest } from "@/lib/api";
import { PaginatedResponse } from "@/types/page";
import { Product } from "@/types/product";
import { unstable_cache } from "next/cache";

export type ProductQuery = {
    page?: number
    pageSize?: number
    name?: string
    categoryId?: string
    hasDiscount?: boolean
}

function normalizeProduct(product: Product): Product {
    const raw = product as Product & {
        status?: string
        discount?: number | string | null
        categories?: Array<{ id: string }>
    }
    const variants = (raw.variants ?? []).map((variant) => ({
        ...variant,
        price:
            variant.price === null || variant.price === undefined
                ? null
                : Number(variant.price),
        isActive: variant.isActive ?? variant.status !== "ARCHIVED",
    }))
    return {
        ...raw,
        price:
            raw.price === null || raw.price === undefined
                ? Number.NaN
                : Number(raw.price),
        discountValue:
            raw.discountValue ??
            (raw.discount === null || raw.discount === undefined
                ? null
                : Number(raw.discount)),
        isActive: raw.status ? raw.status !== "ARCHIVED" : Boolean(raw.isActive),
        categoryId: raw.categoryId ?? raw.categories?.[0]?.id ?? "",
        images: raw.images ?? [],
        variants,
    }
}

export const getFeaturedProducts = unstable_cache(
    async () => {
        const params = new URLSearchParams({
            page: "1",
            pageSize: "3",
        })
        try {
            const data = await apiRequest<PaginatedResponse<Product>>({
                method: "GET",
                url: `/v1/products?${params.toString()}`, //TODO - create a featured products endpoint in the API,
            })

            return { ...data, content: data.content.map(normalizeProduct) }
        } catch (error) {
            console.error("[products] backend request failed", {
                error: error instanceof Error ? error.message : error,
            })
            throw error
        }
    },
    ["list-featured-products"],
    {
        revalidate: 300,
        tags: ["products"],
    })

export function listProducts(query: ProductQuery = {}) {
    const key = JSON.stringify(query)
    return unstable_cache(
        () => requestProducts(query),
        ["list-store-public-products", key],
        {
            revalidate: 300,
            tags: ["products"],
        }
    )()
}

async function requestProducts(query: ProductQuery) {
    try {
        const data = await apiRequest<PaginatedResponse<Product>>({
            method: "GET",
            url: "/v1/products",
            params: query,
        }
        )

        return { ...data, content: data.content.map(normalizeProduct) }
    } catch (error) {
        console.error("[products] backend request failed", {
            query,
            error: error instanceof Error ? error.message : error,
        })
        throw error
    }
}

async function requestProductBySlug(slug: string) {
    const product = await apiRequest<Product>({
        method: "GET",
        url: `/v1/products/${slug}`
    })
    return normalizeProduct(product)
}


export function getProductBySlug(slug: string) {
    return unstable_cache(
        () => requestProductBySlug(slug),
        ["product", slug],
        {
            revalidate: 300,
            tags: ["products"],
        }
    )()
}