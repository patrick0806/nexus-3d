import type { ProductVariant } from "@/types/product"
import { adminCreate, adminDelete, adminUpdate } from "./shared"

export function createAdminVariant(
  productId: string,
  data: Record<string, unknown>
) {
  return adminCreate<ProductVariant>(`/v1/products/${productId}/variants`, data)
}

export function updateAdminVariant(
  productId: string,
  variantId: string,
  data: Record<string, unknown>
) {
  return adminUpdate<ProductVariant>(
    `/v1/products/${productId}/variants/${variantId}`,
    data
  )
}

export function deleteAdminVariant(productId: string, variantId: string) {
  return adminDelete(`/v1/products/${productId}/variants/${variantId}`)
}
