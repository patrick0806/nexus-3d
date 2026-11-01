import { describe, expect, it } from "vitest"

import { adminCouponSchema } from "./admin-coupon-schema"

const validCoupon = {
  code: "PROMO10",
  description: "Desconto de teste",
  discountType: "PERCENTAGE" as const,
  discountValue: 10,
  startsAt: "2026-11-01",
  expiresAt: "2026-12-01",
  maxUses: "",
  active: true,
}

describe("adminCouponSchema", () => {
  it("accepts a valid percentage coupon", () => {
    expect(adminCouponSchema.safeParse(validCoupon).success).toBe(true)
  })

  it("rejects percentage discounts above 100", () => {
    const result = adminCouponSchema.safeParse({
      ...validCoupon,
      discountValue: 101,
    })

    expect(result.success).toBe(false)
  })

  it("rejects an expiration date before the start date", () => {
    const result = adminCouponSchema.safeParse({
      ...validCoupon,
      startsAt: "2026-12-01",
      expiresAt: "2026-11-01",
    })

    expect(result.success).toBe(false)
  })
})
