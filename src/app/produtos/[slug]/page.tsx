import { RiArrowLeftLine } from "@remixicon/react"
import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"

import { Header } from "@/components/structure/header"
import { Footer } from "@/components/structure/footer"
import { JsonLd } from "@/components/structure/json-ld"
import { cleanDescription, absoluteUrl } from "@/lib/seo"
import { ProductDetails } from "@/components/product/product-details"
import { getProductBySlug } from "@/services/product-service"
import { getProductPricing } from "@/lib/pricing"

type ProductDetailProps = { params: Promise<{ slug: string }> }

export async function generateMetadata({
    params,
}: ProductDetailProps): Promise<Metadata> {
    const { slug } = await params
    const product = await getProductBySlug(slug)
    if (!product)
        return {
            title: "Produto não encontrado",
            robots: { index: false, follow: false },
        }
    const description = cleanDescription(
        product.description,
        `Conheça ${product.name}, uma peça impressa em 3D pela Geeknizado para sua mesa, coleção ou setup.`
    )
    const image = product.images?.[0]
    return {
        title: product.name,
        description,
        alternates: { canonical: `/produtos/${product.slug}` },
        openGraph: {
            type: "website",
            title: product.name,
            description,
            url: `/produtos/${product.slug}`,
            images: image
                ? [{ url: image.url, alt: image.altText ?? product.name }]
                : undefined,
        },
        twitter: {
            card: image ? "summary_large_image" : "summary",
            title: product.name,
            description,
            images: image ? [image.url] : undefined,
        },
    }
}

export default async function ProductDetailPage({
    params,
}: ProductDetailProps) {
    const { slug } = await params
    let product

    try {
        product = await getProductBySlug(slug)
    } catch {
        notFound()
    }
    if (!product) notFound()

    const sellableVariants = product.variants.filter(
        (variant) => variant.isActive !== false && variant.status !== "ARCHIVED"
    )
    const variantOffers = sellableVariants
        .map((variant) => ({ variant, pricing: getProductPricing(product, variant) }))
        .filter(({ pricing }) => pricing.finalPrice !== null)
    const productPricing = getProductPricing(product)
    const prices = variantOffers
        .map(({ pricing }) => pricing.finalPrice)
        .filter((price): price is number => price !== null)
    const stockValues = sellableVariants
        .map((variant) => variant.stock)
        .filter((stock): stock is number => typeof stock === "number" && Number.isFinite(stock))
    const availability = !sellableVariants.length
        ? "https://schema.org/OutOfStock"
        : stockValues.length > 0
          ? stockValues.some((stock) => stock > 0)
              ? "https://schema.org/InStock"
              : "https://schema.org/OutOfStock"
          : "https://schema.org/InStock"
    const productJsonLd: Record<string, unknown> = {
        "@context": "https://schema.org",
        "@type": "Product",
        name: product.name,
        description: cleanDescription(
            product.description,
            `Peça impressa em 3D ${product.name} da Geeknizado.`
        ),
        sku: product.sku,
        brand: { "@type": "Brand", name: "Geeknizado" },
        url: absoluteUrl(`/produtos/${product.slug}`),
        image: product.images.map((image) => image.url).filter(Boolean),
        offers:
            prices.length > 1
                ? {
                    "@type": "AggregateOffer",
                    priceCurrency: "BRL",
                    lowPrice: Math.min(...prices),
                    highPrice: Math.max(...prices),
                    offerCount: prices.length,
                    availability,
                    seller: { "@type": "Organization", name: "Geeknizado" },
                    url: absoluteUrl(`/produtos/${product.slug}`),
                }
                : {
                    "@type": "Offer",
                    priceCurrency: "BRL",
                    price: productPricing.finalPrice ?? prices[0] ?? 0,
                    availability,
                    seller: { "@type": "Organization", name: "Geeknizado" },
                    url: absoluteUrl(`/produtos/${product.slug}`),
                },
    }
    const breadcrumbJsonLd: Record<string, unknown> = {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
            {
                "@type": "ListItem",
                position: 1,
                name: "Início",
                item: absoluteUrl("/"),
            },
            {
                "@type": "ListItem",
                position: 2,
                name: "Produtos",
                item: absoluteUrl("/produtos"),
            },
            {
                "@type": "ListItem",
                position: 3,
                name: product.name,
                item: absoluteUrl(`/produtos/${product.slug}`),
            },
        ],
    }

    return (
        <div className="min-h-screen bg-background">
            <JsonLd data={productJsonLd} />
            <JsonLd data={breadcrumbJsonLd} />
            <Header />
            <main className="mx-auto max-w-7xl px-6 py-10">
                <Link
                    href="/produtos"
                    className="inline-flex items-center gap-2 text-xs font-bold tracking-widest text-muted-foreground uppercase hover:text-primary"
                >
                    <RiArrowLeftLine className="size-4" /> Voltar ao catálogo
                </Link>
                <ProductDetails product={product} />
            </main>
            <Footer />
        </div>
    )
}
