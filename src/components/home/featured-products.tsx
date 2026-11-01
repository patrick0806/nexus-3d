import { RiArrowRightLine } from "@remixicon/react";
import Link from "next/link";
import { ProductCard } from "../product-card";
import { getFeaturedProducts } from "@/services/product-service";

async function Products() {
    let products;
    try {
        products = await getFeaturedProducts();
    } catch {
        return (
            <div className="col-span-full rounded-2xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
                O catálogo está acordando. Tente novamente em alguns instantes.
            </div>
        )
    }
    return products.content.length ? (
        products.content.map((product) => (
            <ProductCard key={product.id} product={product} />
        ))
    ) : (
        <div className="col-span-full rounded-2xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
            Novas peças estão chegando. Explore o catálogo em breve.
        </div>
    )
}

export function FeaturedProducts() {
    return (
        <section className="mx-auto max-w-7xl px-6 py-20">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                    <p className="text-[10px] font-bold tracking-[.22em] text-primary uppercase">
                        Curadoria Geeknizado
                    </p>
                    <h2 className="mt-2 text-3xl sm:text-4xl">
                        Peças que puxam conversa
                    </h2>
                    <p className="mt-3 max-w-lg text-sm leading-6 text-muted-foreground">
                        Escolha um objeto com presença para a sua mesa, estante ou
                        setup.
                    </p>
                </div>
                <Link
                    href="/produtos"
                    className="inline-flex items-center gap-2 text-xs font-bold tracking-widest text-muted-foreground uppercase hover:text-primary"
                >
                    Ver catálogo <RiArrowRightLine />
                </Link>
            </div>
            <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                <Products />
            </div>
        </section>
    )
}