import { Button } from "@/components/ui/button"
import { CouponForm } from "@/components/cart/coupon-form"
import { formatMoney } from "@/lib/pricing"
import Image from "next/image"
import type { CartItem } from "@/types/cart"
import type { AppliedCoupon } from "@/types/coupon"

const money = (value: number | string | undefined) => formatMoney(value)

type CheckoutSummaryProps = {
  items: CartItem[]
  subtotal: number
  discount: number
  discountedSubtotal: number
  coupon: AppliedCoupon | null
  shippingAmount: number
  shippingMethod: string | null
  pending: boolean
  canSubmit: boolean
  submitError: string
  onSubmit: () => void
}

export function CheckoutSummary({
  items,
  subtotal,
  discount,
  discountedSubtotal,
  coupon,
  shippingAmount,
  shippingMethod,
  pending,
  canSubmit,
  submitError,
  onSubmit,
}: CheckoutSummaryProps) {
  return (
    <aside className="h-fit min-w-0 rounded-2xl border border-border bg-card p-4 lg:sticky lg:top-24 lg:p-6">
      <p className="text-xs font-bold tracking-widest text-primary uppercase">
        Resumo da compra
      </p>
      <div className="mt-5 grid gap-3 border-y border-border py-4">
        {items.map((item) => (
          <div
            key={`${item.productId}-${item.variantId ?? "base"}`}
            className="flex items-center gap-3"
          >
            <div className="grid size-14 shrink-0 place-items-center overflow-hidden rounded-lg bg-secondary">
              {item.imageUrl ? (
                <Image
                  src={item.imageUrl}
                  alt=""
                  unoptimized
                  width={56}
                  height={56}
                  className="size-full object-cover"
                />
              ) : (
                <span className="text-[10px] text-muted-foreground">
                  Sem imagem
                </span>
              )}
            </div>
            <div className="min-w-0">
              <p className="line-clamp-2 text-sm font-medium break-words">
                {item.name}
              </p>
              {item.variantName && (
                <p className="mt-1 truncate text-xs text-muted-foreground">
                  Variação: {item.variantName}
                </p>
              )}
              <p className="mt-1 text-xs text-muted-foreground">
                Quantidade: {item.quantity}
              </p>
              <p className="mt-1 flex flex-wrap items-center gap-1 text-xs text-primary">
                {item.discountLabel && (
                  <span className="rounded bg-accent/20 px-1.5 py-0.5 font-bold text-accent-foreground">
                    {item.discountLabel}
                  </span>
                )}
                {item.originalPrice && (
                  <span className="text-muted-foreground line-through">
                    {money(item.originalPrice)}
                  </span>
                )}
                <span>{money(item.price)} cada</span>
              </p>
            </div>
          </div>
        ))}
      </div>
      <div className="flex justify-between text-sm">
        <span className="text-muted-foreground">Produtos</span>
        <span>{money(subtotal)}</span>
      </div>
      <div className="mt-2 flex justify-between text-sm">
        <span className="text-muted-foreground">Frete</span>
        <span>
          {shippingMethod ? money(shippingAmount) : "Calcule na entrega"}
        </span>
      </div>
      <div className="mt-5">
        <CouponForm compact />
      </div>
      {discount > 0 && (
        <div className="mt-2 flex justify-between text-sm text-success">
          <span>Desconto ({coupon?.code})</span>
          <span>- {money(discount)}</span>
        </div>
      )}
      <div className="mt-5 flex justify-between border-t border-border pt-5 text-lg">
        <span>Total estimado</span>
        <strong className="font-display">
          {money(discountedSubtotal + shippingAmount)}
        </strong>
      </div>
      {submitError && (
        <p
          role="alert"
          className="mt-5 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive"
        >
          {submitError}
        </p>
      )}
      <Button
        type="button"
        onClick={onSubmit}
        disabled={!canSubmit || pending}
        size="lg"
        className="mt-6 h-11 w-full"
      >
        {pending ? "Criando pedido…" : "Confirmar pedido"}
      </Button>
      <p className="mt-3 text-center text-[11px] leading-4 text-muted-foreground">
        O total oficial será calculado e retornado pelo backend.
      </p>
    </aside>
  )
}
