import { RiPaletteLine, RiPriceTag3Line } from "@remixicon/react"
import Link from "next/link"

import type { Category } from "@/types/category"
import type { Theme } from "@/types/product"

export function TaxonomyCardGrid({
  items,
  type,
}: {
  items: Array<Category | Theme>
  type: "category" | "theme"
}) {
  return (
    <div className="grid gap-5 py-10 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((item) => {
        const href =
          type === "category"
            ? `/produtos?categoryId=${encodeURIComponent(item.id)}`
            : `/produtos?themeId=${encodeURIComponent(item.id)}`
        const Icon = type === "category" ? RiPriceTag3Line : RiPaletteLine
        return (
          <Link
            key={item.id}
            href={href}
            className="group overflow-hidden rounded-2xl border border-border/70 bg-card transition-transform hover:-translate-y-1 hover:border-primary/50"
          >
            <div className="aspect-[16/10] overflow-hidden bg-secondary">
              {item.imageUrl ? (
                <img
                  src={item.imageUrl}
                  alt=""
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
              ) : (
                <div className="grid h-full place-items-center bg-gradient-to-br from-secondary to-muted text-primary">
                  <Icon className="size-12" aria-hidden="true" />
                </div>
              )}
            </div>
            <div className="p-5">
              <p className="text-lg font-semibold">{item.name}</p>
              {item.slug && (
                <p className="mt-1 text-xs text-muted-foreground">
                  /{item.slug}
                </p>
              )}
              <p className="mt-4 text-xs font-bold tracking-widest text-primary uppercase">
                Ver produtos →
              </p>
            </div>
          </Link>
        )
      })}
    </div>
  )
}
