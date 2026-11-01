import { Product } from "@/types/product";
import { ProductCard } from "../product-card";

export function ProductList({ products }: { products: Product[] }) {
    return (
        <div className="grid gap-5 py-10 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => (
                <ProductCard key={product.id} product={product} />
            ))}
        </div>
    )
}