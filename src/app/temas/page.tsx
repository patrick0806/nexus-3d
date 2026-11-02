import type { Metadata } from "next"

import { TaxonomyCardGrid } from "@/components/catalog/taxonomy-card-grid"
import { Footer } from "@/components/structure/footer"
import { Header } from "@/components/structure/header"
import { listThemes } from "@/services/themes"

export const metadata: Metadata = {
  title: "Temas",
  description: "Explore os temas de peças impressas em 3D da Geeknizado.",
}

export const dynamic = "force-dynamic"

export default async function ThemesPage() {
  let themes
  try {
    themes = (await listThemes()).content.filter((theme) => theme.isActive)
  } catch {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="mx-auto max-w-7xl px-6 py-14">
          <p
            role="alert"
            className="rounded-2xl border border-dashed p-10 text-center text-sm text-muted-foreground"
          >
            Não conseguimos carregar os temas agora.
          </p>
        </main>
        <Footer />
      </div>
    )
  }
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="mx-auto max-w-7xl px-6 py-14">
        <div className="flex flex-col justify-between gap-6 border-b border-border/70 pb-8 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="text-[10px] font-bold tracking-[.22em] text-primary uppercase">
              Catálogo Geeknizado
            </p>
            <h1 className="mt-2 text-4xl sm:text-5xl">Temas</h1>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              Navegue por universos e encontre produtos com a mesma identidade.
            </p>
          </div>
        </div>
        {themes.length ? (
          <TaxonomyCardGrid items={themes} type="theme" />
        ) : (
          <div className="grid min-h-64 place-items-center py-16 text-center">
            <p className="text-sm text-muted-foreground">
              Nenhum tema disponível.
            </p>
          </div>
        )}
      </main>
      <Footer />
    </div>
  )
}
