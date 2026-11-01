import { listProducts, type ProductQuery } from "@/services/product-service"

export function getCachedProducts(query: ProductQuery = {}) {
  return listProducts(query)
}
