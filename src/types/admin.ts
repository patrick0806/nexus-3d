import type { Category } from "@/types/category"
import type { Product, ProductVariant, Theme } from "@/types/product"
import type { Order } from "@/types/order"

export type AdminRole = "ADMIN" | "ROLE_ADMIN" | string

export type AdminUser = {
  id: string
  name: string
  email: string
  cpf?: string | null
  birthdate?: string | null
  phoneNumber?: string | null
  role: AdminRole
  isActive: boolean
  mfaEnabled?: boolean
  createdAt?: string
  updatedAt?: string
}

export type AdminProduct = Product & {
  status?: string
  variants: ProductVariant[]
}

export type AdminOrder = Order & {
  customerEmail?: string
  customerName?: string
  totalAmount?: number | string
}

export type AdminCoupon = {
  id: string
  code: string
  description?: string | null
  discountType: "PERCENTAGE" | "FIXED"
  discountValue: number | string
  startsAt?: string | null
  expiresAt?: string | null
  maxUses?: number | null
  usedCount?: number
  active?: boolean
}

export type AdminMetricsOrder = Pick<
  AdminOrder,
  | "id"
  | "orderNumber"
  | "status"
  | "paymentStatus"
  | "createdAt"
  | "total"
  | "totalAmount"
  | "items"
> & {
  orderItems?: Array<{
    name?: string
    productName?: string
    productNameSnapshot?: string
    quantity?: number | string
  }>
}

export type AdminCategory = Category
export type AdminTheme = Theme
