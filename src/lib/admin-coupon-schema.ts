import { z } from "zod"

export const adminCouponSchema = z
  .object({
    code: z.string().trim().min(3, "Informe um código válido.").max(30),
    description: z.string().trim().max(160),
    discountType: z.enum(["PERCENTAGE", "FIXED"]),
    discountValue: z.coerce
      .number()
      .positive("Informe um desconto maior que zero."),
    startsAt: z.string(),
    expiresAt: z.string(),
    maxUses: z.union([z.literal(""), z.coerce.number().int().positive()]),
    active: z.boolean(),
  })
  .refine(
    (data) => data.discountType !== "PERCENTAGE" || data.discountValue <= 100,
    {
      message: "O desconto percentual não pode passar de 100%.",
      path: ["discountValue"],
    }
  )
  .refine(
    (data) =>
      !data.startsAt || !data.expiresAt || data.startsAt <= data.expiresAt,
    {
      message: "A validade final deve ser posterior à inicial.",
      path: ["expiresAt"],
    }
  )

export type AdminCouponValues = z.infer<typeof adminCouponSchema>
export type AdminCouponFormInput = z.input<typeof adminCouponSchema>
