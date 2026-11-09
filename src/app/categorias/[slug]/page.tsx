import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { ProductList } from "@/components/product/product-list"
import { Footer } from "@/components/structure/footer"
import { Header } from "@/components/structure/header"
import { JsonLd } from "@/components/structure/json-ld"
import { absoluteUrl } from "@/lib/seo"
import { listCategories } from "@/services/categories"
import { listProducts } from "@/services/product-service"

type CategoryPageProps = { params: Promise<{ slug: string }> }

export const dynamic = "force-dynamic"

async function getCategory(slug: string) {
  const response = await listCategories()
  return response.content.find(
    (category) => category.isActive && category.slug === slug
  )
}

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
  const { slug } = await params
  const category = await getCategory(slug)
  if (!category) return { title: "Categoria não encontrada", robots: { index: false } }
  return {
    title: `${category.name} | Peças impressas em 3D`,
    description: `Explore peças impressas em 3D da categoria ${category.name} na Geeknizado.`,
    alternates: { canonical: `/categorias/${category.slug}` },
  }
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { slug } = await params
  const category = await getCategory(slug)
  if (!category?.slug) notFound()

  const products = await listProducts({ categoryId: category.id, page: 1, pageSize: 100 })
  const items = products.content.filter((product) => product.isActive)

  return (
    <div className="min-h-screen bg-background">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: category.name,
          url: absoluteUrl(`/categorias/${category.slug}`),
          mainEntity: {
            "@type": "ItemList",
            itemListElement: items.map((product, index) => ({
              "@type": "ListItem",
              position: index + 1,
              name: product.name,
              url: absoluteUrl(`/produtos/${product.slug}`),
            })),
          },
        }}
      />
      <Header />
      <main className="mx-auto max-w-7xl px-6 py-14">
        <p className="text-[10px] font-bold tracking-[.22em] text-primary uppercase">
          Categoria Geeknizado
        </p>
        <h1 className="mt-2 text-4xl sm:text-5xl">{category.name}</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
          Encontre peças impressas em 3D para seu espaço, coleção ou setup.
        </p>
        <div className="mt-10">
          {items.length ? (
            <ProductList products={items} />
          ) : (
            <p className="py-16 text-center text-sm text-muted-foreground">
              Nenhum produto disponível nesta categoria.
            </p>
          )}
        </div>
      </main>
      <Footer />
    </div>
  )
}
