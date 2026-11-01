"use client"

import { useForm } from "react-hook-form"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"

import { useCart } from "@/hooks/use-cart"
import { validateCoupon } from "@/services/coupon-service"
import { formatMoney } from "@/lib/pricing"

const couponSchema = z.object({
    code: z
        .string()
        .trim()
        .min(1, "Informe um código de cupom.")
        .transform((value) => value.toUpperCase()),
})

type CouponFormData = z.infer<typeof couponSchema>

export function CouponForm({ compact = false }: { compact?: boolean }) {
    const { items, subtotal, coupon, applyCoupon, removeCoupon } = useCart()

    const {
        register,
        handleSubmit,
        reset,
        setError,
        clearErrors,
        watch,
        formState: { errors, isSubmitting },
    } = useForm<CouponFormData>({
        resolver: zodResolver(couponSchema),
        defaultValues: {
            code: coupon?.code ?? "",
        },
    })

    const code = watch("code")

    async function onSubmit({ code }: CouponFormData) {
        clearErrors("root.server")

        try {
            const result = await validateCoupon(
                code,
                items.map(({ variantId, quantity }) => ({
                    variantId,
                    quantity,
                })),
                subtotal
            )

            applyCoupon(result)
            reset({ code: result.code })
        } catch (cause) {
            setError("root.server", {
                type: "server",
                message:
                    cause instanceof Error
                        ? cause.message
                        : "Cupom inválido ou indisponível.",
            })
        }
    }

    if (coupon) {
        return (
            <div className="rounded-lg border border-success/30 bg-success/10 p-3 text-sm">
                <div className="flex items-center justify-between gap-3">
                    <span>
                        <strong>{coupon.code}</strong> aplicado
                    </span>

                    <button
                        type="button"
                        onClick={() => {
                            removeCoupon()
                            reset({ code: "" })
                        }}
                        className="text-xs font-bold text-destructive hover:underline"
                    >
                        Remover
                    </button>
                </div>

                <p className="mt-1 text-xs text-muted-foreground">
                    Desconto de {formatMoney(coupon.discountAmount)}
                </p>
            </div>
        )
    }

    return (
        <form
            onSubmit={handleSubmit(onSubmit)}
            noValidate
            className={
                compact
                    ? "grid gap-2"
                    : "grid gap-3 rounded-xl border border-border bg-background p-4"
            }
        >
            <label
                htmlFor="coupon-code"
                className="text-xs font-bold tracking-wider text-muted-foreground uppercase"
            >
                Cupom de desconto
            </label>

            <div className="flex gap-2">
                <input
                    id="coupon-code"
                    aria-label="Código do cupom"
                    aria-invalid={!!errors.code}
                    placeholder="EX: GEEK10"
                    className="h-10 min-w-0 flex-1 rounded-lg border border-border bg-card px-3 text-sm outline-none focus:border-primary"
                    {...register("code", {
                        onChange: (event) => {
                            event.target.value = event.target.value.toUpperCase()
                            clearErrors("root.server")
                        },
                    })}
                />

                <button
                    type="submit"
                    disabled={isSubmitting || !code?.trim()}
                    className="rounded-lg bg-primary px-4 text-xs font-bold text-primary-foreground disabled:opacity-50"
                >
                    {isSubmitting ? "Validando…" : "Aplicar"}
                </button>
            </div>

            {(errors.code || errors.root?.server) && (
                <p role="alert" className="text-xs text-destructive">
                    {errors.code?.message || errors.root?.server?.message}
                </p>
            )}
        </form>
    )
}