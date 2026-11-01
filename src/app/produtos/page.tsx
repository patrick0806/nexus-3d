import type { Metadata } from "next"

import { Header } from "@/components/structure/header"
import { Footer } from "@/components/structure/footer"
import { listProducts } from "@/services/product-service"
import { listCategories } from "@/services/categories"
import { listThemes } from "@/services/themes"
import { ApiError } from "@/types/error"
import { JsonLd } from "@/components/structure/json-ld"
import { FailLoadProducts } from "@/components/product/fail-load-products"
import { EmptyProductList } from "@/components/product/empty-product-list"
import { ProductList } from "@/components/product/product-list"
import { ProductFiltersForm } from "@/components/product/product-filters-form"

type ProductsPageProps = {
  searchParams: Promise<{
    q?: string
    categoryId?: string
    themeId?: string
    page?: string
  }>
}

export async function generateMetadata({
  searchParams,
}: ProductsPageProps): Promise<Metadata> {
  const params = await searchParams
  const hasFilter = Boolean(
    params.q ||
    params.categoryId ||
    params.themeId ||
    (params.page && params.page !== "1")
  )
  const title = params.q
    ? `Resultados para “${params.q}”`
    : "Produtos impressos em 3D"
  const description = params.q
    ? `Encontre peças impressas em 3D relacionadas a ${params.q} na Geeknizado.`
    : "Explore peças impressas em 3D para RPG, decoração, coleções e setups gamer."
  return {
    title,
    description,
    alternates: { canonical: "/produtos" },
    robots: hasFilter
      ? { index: false, follow: true }
      : { index: true, follow: true },
    openGraph: { title, description, url: "/produtos", type: "website" },
    twitter: { card: "summary_large_image", title, description },
  }
}

export default async function ProductsPage({
  searchParams,
}: ProductsPageProps) {
  const params = await searchParams
  const query = {
    page: Number(params.page) || 1,
    pageSize: 12,
    name: params.q,
    categoryId: params.categoryId,
    themeId: params.themeId,
  }
  let products
  let categories = {
    content: [] as Array<{ id: string; name: string; isActive: boolean }>,
  }
  let themes = {
    content: [] as Array<{ id: string; name: string; isActive: boolean }>,
  }
  let loadError: unknown = null

  try {
    ;[products, categories, themes] = await Promise.all([
      listProducts(query),
      listCategories(),
      listThemes(),
    ])
  } catch (error) {
    loadError = error
  }

  const message =
    loadError instanceof ApiError && loadError.status === 503
      ? "A API está temporariamente indisponível."
      : "Não conseguimos carregar o catálogo agora."
  const listItems =
    products?.content
      .filter((product) => product.isActive)
      .map((product, index) => ({
        "@type": "ListItem",
        position: index + 1,
        url: `/produtos/${product.slug}`,
        name: product.name,
      })) ?? []
  return (
    <div className="min-h-screen bg-background">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: "Produtos Geeknizado",
          itemListElement: listItems,
        }}
      />
      <Header />
      <main className="mx-auto max-w-7xl px-6 py-14">
        <div className="flex flex-col justify-between gap-6 border-b border-border/70 pb-8 md:flex-row md:items-end">
          <div>
            <p className="text-[10px] font-bold tracking-[.22em] text-primary uppercase">
              Catálogo Geeknizado
            </p>
            <h1 className="mt-2 text-4xl sm:text-5xl">
              Peças impressas em 3D para o seu universo
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-muted-foreground">
              Objetos para mesas de RPG, setups gamer e todos os espaços que
              merecem mais personalidade.
            </p>
          </div>
          <ProductFiltersForm
            initialQuery={params.q}
            initialCategoryId={params.categoryId}
            initialThemeId={params.themeId}
            categories={categories.content}
            themes={themes.content}
          />
        </div>
        {products ? (
          products.content.length === 0 ? (
            <EmptyProductList />
          ) : (
            <ProductList products={products.content} />
          )
        ) : (
          <FailLoadProducts message={message} />
        )}
      </main>
      <Footer />
    </div>
  )
}
