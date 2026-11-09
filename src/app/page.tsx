import { BrandValues } from "@/components/home/brand-values"
import { FeaturedProducts } from "@/components/home/featured-products"
import { Hero } from "@/components/home/hero"
import { Footer } from "@/components/structure/footer"
import { Header } from "@/components/structure/header"
import { JsonLd } from "@/components/structure/json-ld"
import { absoluteUrl } from "@/lib/seo"

export const dynamic = "force-dynamic"

export default async function HomePage() {
  return (
    <div className="min-h-screen bg-background">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "OnlineStore",
          name: "Geeknizado",
          url: absoluteUrl("/"),
          description:
            "Peças impressas em 3D para mesas de RPG, decoração, coleções e setups gamer.",
          logo: absoluteUrl("/icon.svg"),
          image: absoluteUrl("/geeknizado-og.svg"),
          areaServed: "BR",
          sameAs: [],
        }}
      />
      <Header />
      <main>
        <Hero />
        <BrandValues />
        <FeaturedProducts />
      </main>
      <Footer />
    </div>
  )
}
