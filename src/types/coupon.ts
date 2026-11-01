export type Coupon = {
    id: string
    code: string
    description?: string | null
    discountType: "PERCENTAGE" | "FIXED"
    discountValue: number
    startsAt?: string | null
    expiresAt?: string | null
    active: boolean
    maxUses?: number | null
    usedCount?: number
}

export type AppliedCoupon = {
    code: string
    couponId?: string
    discountAmount: number
    subtotal?: number
    total?: number
}

export type CouponCartItem = { variantId: string | null; quantity: number }

export type CouponValidation = AppliedCoupon & {
    message?: string
    subtotalAfterDiscount?: number | string
}