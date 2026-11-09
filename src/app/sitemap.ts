import type { MetadataRoute } from "next"

import { getCachedProducts } from "@/lib/api/server"
import { absoluteUrl } from "@/lib/seo"
import { listCategories } from "@/services/categories"
import { listThemes } from "@/services/themes"

export const dynamic = "force-dynamic"

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticPages = [
    "/",
    "/produtos",
    "/categorias",
    "/temas",
    "/sobre",
    "/contato",
    "/suporte",
    "/trocas-e-devolucoes",
    "/privacidade",
    "/termos",
    "/cookies",
  ]
  let products: Awaited<ReturnType<typeof getCachedProducts>>["content"] = []
  let categories: Awaited<ReturnType<typeof listCategories>>["content"] = []
  let themes: Awaited<ReturnType<typeof listThemes>>["content"] = []
  try {
    const [firstPage, categoryResponse, themeResponse] = await Promise.all([
      getCachedProducts({ page: 1, pageSize: 100 }),
      listCategories(),
      listThemes(),
    ])
    const remainingPages = await Promise.all(
      Array.from(
        { length: Math.max(0, firstPage.totalPages - 1) },
        (_, index) => getCachedProducts({ page: index + 2, pageSize: 100 })
      )
    )
    products = [firstPage, ...remainingPages]
      .flatMap((page) => page.content)
      .filter((product) => product.isActive)
    categories = categoryResponse.content.filter((category) => category.isActive)
    themes = themeResponse.content.filter((theme) => theme.isActive)
  } catch {
    products = []
  }
  return [
    ...staticPages.map((path) => ({
      url: absoluteUrl(path),
      changeFrequency:
        path === "/" || path === "/produtos"
          ? ("daily" as const)
          : ("monthly" as const),
      priority: path === "/" ? 1 : path === "/produtos" ? 0.9 : 0.5,
    })),
    ...products.map((product) => ({
      url: absoluteUrl(`/produtos/${product.slug}`),
      ...(product.updatedAt ? { lastModified: product.updatedAt } : {}),
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    ...categories.flatMap((category) =>
      category.slug
        ? [{
            url: absoluteUrl(`/categorias/${category.slug}`),
            changeFrequency: "weekly" as const,
            priority: 0.7,
          }]
        : []
    ),
    ...themes.flatMap((theme) =>
      theme.slug
        ? [{
            url: absoluteUrl(`/temas/${theme.slug}`),
            changeFrequency: "weekly" as const,
            priority: 0.7,
          }]
        : []
    ),
  ]
}
