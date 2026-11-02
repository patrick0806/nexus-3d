import type { Metadata } from "next"

import { TaxonomyCardGrid } from "@/components/catalog/taxonomy-card-grid"
import { Footer } from "@/components/structure/footer"
import { Header } from "@/components/structure/header"
import { listCategories } from "@/services/categories"

export const metadata: Metadata = {
  title: "Categorias",
  description: "Explore as categorias de peças impressas em 3D da Geeknizado.",
}

export const dynamic = "force-dynamic"

export default async function CategoriesPage() {
  let categories: Awaited<ReturnType<typeof listCategories>>["content"] = []
  let loadError = false
  try {
    categories = (await listCategories()).content.filter(
      (category) => category.isActive
    )
  } catch {
    loadError = true
  }
  if (loadError)
    return (
      <TaxonomyError label="Não conseguimos carregar as categorias agora." />
    )
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="mx-auto max-w-7xl px-6 py-14">
        <PageIntro
          title="Categorias"
          description="Encontre a peça certa para o seu espaço, coleção ou setup."
        />
        {categories.length ? (
          <TaxonomyCardGrid items={categories} type="category" />
        ) : (
          <EmptyTaxonomy label="Nenhuma categoria disponível." />
        )}
      </main>
      <Footer />
    </div>
  )
}

function PageIntro({
  title,
  description,
}: {
  title: string
  description: string
}) {
  return (
    <div className="mb-10 max-w-2xl">
      <p className="text-[10px] font-bold tracking-[.22em] text-primary uppercase">
        Catálogo Geeknizado
      </p>
      <h1 className="mt-2 text-4xl sm:text-5xl">{title}</h1>
      <p className="mt-3 text-sm leading-6 text-muted-foreground">
        {description}
      </p>
    </div>
  )
}

function EmptyTaxonomy({ label }: { label: string }) {
  return (
    <p className="rounded-2xl border border-dashed p-10 text-center text-sm text-muted-foreground">
      {label}
    </p>
  )
}

function TaxonomyError({ label }: { label: string }) {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="mx-auto max-w-7xl px-6 py-14">
        <p
          role="alert"
          className="rounded-2xl border border-dashed p-10 text-center text-sm text-muted-foreground"
        >
          {label}
        </p>
      </main>
      <Footer />
    </div>
  )
}
