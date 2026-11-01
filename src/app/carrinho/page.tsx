
import { CartView } from "@/components/cart/cart-view"
import { Footer } from "@/components/structure/footer"
import { Header } from "@/components/structure/header"

export const metadata = { title: "Carrinho" }

export default function CartPage() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="mx-auto max-w-7xl px-6 py-14">
        <p className="text-[10px] font-bold tracking-[.22em] text-primary uppercase">
          Sua seleção
        </p>
        <h1 className="mt-2 text-4xl">Carrinho</h1>
        <div className="mt-10">
          <CartView />
        </div>
      </main>
      <Footer />
    </div>
  )
}
