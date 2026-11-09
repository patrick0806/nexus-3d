import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { ProductList } from "@/components/product/product-list"
import { Footer } from "@/components/structure/footer"
import { Header } from "@/components/structure/header"
import { JsonLd } from "@/components/structure/json-ld"
import { absoluteUrl } from "@/lib/seo"
import { listProducts } from "@/services/product-service"
import { listThemes } from "@/services/themes"

type ThemePageProps = { params: Promise<{ slug: string }> }

export const dynamic = "force-dynamic"

async function getTheme(slug: string) {
  const response = await listThemes()
  return response.content.find((theme) => theme.isActive && theme.slug === slug)
}

export async function generateMetadata({ params }: ThemePageProps): Promise<Metadata> {
  const { slug } = await params
  const theme = await getTheme(slug)
  if (!theme) return { title: "Tema não encontrado", robots: { index: false } }
  return {
    title: `${theme.name} | Peças impressas em 3D`,
    description: `Explore peças impressas em 3D com o tema ${theme.name} na Geeknizado.`,
    alternates: { canonical: `/temas/${theme.slug}` },
  }
}

export default async function ThemePage({ params }: ThemePageProps) {
  const { slug } = await params
  const theme = await getTheme(slug)
  if (!theme?.slug) notFound()

  const products = await listProducts({ themeId: theme.id, page: 1, pageSize: 100 })
  const items = products.content.filter((product) => product.isActive)

  return (
    <div className="min-h-screen bg-background">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: theme.name,
          url: absoluteUrl(`/temas/${theme.slug}`),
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
          Tema Geeknizado
        </p>
        <h1 className="mt-2 text-4xl sm:text-5xl">{theme.name}</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
          Navegue por peças com a mesma identidade para sua coleção e seu espaço.
        </p>
        <div className="mt-10">
          {items.length ? (
            <ProductList products={items} />
          ) : (
            <p className="py-16 text-center text-sm text-muted-foreground">
              Nenhum produto disponível neste tema.
            </p>
          )}
        </div>
      </main>
      <Footer />
    </div>
  )
}
