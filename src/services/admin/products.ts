import type { ProductQuery } from "@/services/product-service"
import type { AdminProduct } from "@/types/admin"
import {
  adminCreate,
  adminDelete,
  adminGet,
  adminList,
  adminUpdate,
} from "./shared"

export function listAdminProducts(query: ProductQuery = {}) {
  return adminList<AdminProduct>("/v1/products", { pageSize: 10, ...query })
}

export function getAdminProduct(id: string) {
  return adminGet<AdminProduct>(`/v1/products/${id}`)
}

export function createAdminProduct(data: Record<string, unknown>) {
  return adminCreate<AdminProduct>("/v1/products", data)
}

export function updateAdminProduct(id: string, data: Record<string, unknown>) {
  return adminUpdate<AdminProduct>(`/v1/products/${id}`, data)
}

export function deleteAdminProduct(id: string) {
  return adminDelete(`/v1/products/${id}`)
}
