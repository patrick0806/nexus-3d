import type { MetadataRoute } from "next"

import { getCachedProducts } from "@/lib/api/server"
import { absoluteUrl } from "@/lib/seo"

export const dynamic = "force-dynamic"

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticPages = [
    "/",
    "/produtos",
    "/sobre",
    "/contato",
    "/suporte",
    "/trocas-e-devolucoes",
    "/privacidade",
    "/termos",
    "/cookies",
  ]
  let products: Awaited<ReturnType<typeof getCachedProducts>>["content"] = []
  try {
    const firstPage = await getCachedProducts({ page: 1, pageSize: 100 })
    const remainingPages = await Promise.all(
      Array.from(
        { length: Math.max(0, firstPage.totalPages - 1) },
        (_, index) => getCachedProducts({ page: index + 2, pageSize: 100 })
      )
    )
    products = [firstPage, ...remainingPages]
      .flatMap((page) => page.content)
      .filter((product) => product.isActive)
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
      lastModified: new Date(),
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
  ]
}
