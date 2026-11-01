import { apiRequest } from "@/lib/api"
import { CouponCartItem, CouponValidation } from "@/types/coupon"

export async function validateCoupon(
    code: string,
    items: CouponCartItem[],
    subtotal: number
) {
    const response = await apiRequest<CouponValidation>({
        method: "POST",
        url: "/v1/coupons/validate",
        data: { code: code.trim().toUpperCase(), items, subtotal },
    })
    return {
        ...response,
        code: response.code?.toUpperCase() ?? code.trim().toUpperCase(),
        discountAmount: Number(response.discountAmount ?? 0),
        subtotal:
            response.subtotal === undefined ? subtotal : Number(response.subtotal),
        total:
            response.total === undefined
                ? Math.max(0, subtotal - Number(response.discountAmount ?? 0))
                : Number(response.total),
    }
}