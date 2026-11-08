import type { MetadataRoute } from "next"

import { absoluteUrl } from "@/lib/seo"

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/produtos", "/produtos/", "/categorias", "/temas"],
        disallow: [
          "/admin",
          "/conta",
          "/carrinho",
          "/checkout",
          "/pedido",
          "/entrar",
          "/criar-conta",
          "/api/",
        ],
      },
    ],
    sitemap: absoluteUrl("/sitemap.xml"),
  }
}
