import { Category } from "./category"

export type Theme = {
  id: string
  name: string
  slug?: string
  imageUrl?: string | null
  imageKey?: string | null
  isActive: boolean
}

export type ProductVariant = {
  id: string
  productId?: string
  name: string
  sku?: string | null
  attributes?: Record<string, string>
  price: number | null
  stock?: number | null
  discount?: number | string | null
  discountType?: "PERCENTAGE" | "FIXED"
  isActive: boolean
  status?: "ACTIVE" | "ARCHIVED" | string
  images?: Array<{
    id?: string
    url: string
    objectKey?: string
    altText?: string | null
    position?: number
  }>
}

export type Product = {
  categories?: Array<Category>
  id: string
  name: string
  slug: string
  description?: string | null
  sku: string
  width?: string | number | null
  height?: string | number | null
  length?: string | number | null
  price: number
  discountType?: "PERCENTAGE" | "FIXED" | null
  discountValue?: number | null
  discount?: number | string | null
  status?: "ACTIVE" | "ARCHIVED" | string
  categoryId: string
  themeId?: string | null
  theme?: Theme | null
  isActive: boolean
  createdAt?: string
  updatedAt?: string
  stock?: number | null
  images: Array<{
    id?: string
    url: string
    objectKey?: string
    altText?: string | null
    position?: number
    variantId?: string | null
  }>
  variants: ProductVariant[]
}
