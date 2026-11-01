"use client"

import { useEffect } from "react"
import { useForm, Controller } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { MoneyInput } from "@/components/ui/money-input"
import {
  adminCouponSchema,
  type AdminCouponFormInput,
  type AdminCouponValues,
} from "@/lib/admin-coupon-schema"
import type { AdminCoupon } from "@/types/admin"

const defaults: AdminCouponValues = {
  code: "",
  description: "",
  discountType: "PERCENTAGE",
  discountValue: 0,
  startsAt: "",
  expiresAt: "",
  maxUses: "",
  active: true,
}
function dateValue(value?: string | null) {
  return value?.slice(0, 10) ?? ""
}

export function AdminCouponForm({
  coupon,
  pending,
  onSubmit,
  onCancel,
}: {
  coupon?: AdminCoupon | null
  pending?: boolean
  onSubmit: (values: AdminCouponValues) => Promise<void>
  onCancel: () => void
}) {
  const {
    register,
    control,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<AdminCouponFormInput, unknown, AdminCouponValues>({
    resolver: zodResolver(adminCouponSchema),
    defaultValues: coupon
      ? {
          code: coupon.code,
          description: coupon.description ?? "",
          discountType: coupon.discountType,
          discountValue: Number(coupon.discountValue),
          startsAt: dateValue(coupon.startsAt),
          expiresAt: dateValue(coupon.expiresAt),
          maxUses: coupon.maxUses ?? "",
          active: coupon.active !== false,
        }
      : defaults,
  })
  const discountType = watch("discountType")
  useEffect(() => {
    reset(
      coupon
        ? {
            code: coupon.code,
            description: coupon.description ?? "",
            discountType: coupon.discountType,
            discountValue: Number(coupon.discountValue),
            startsAt: dateValue(coupon.startsAt),
            expiresAt: dateValue(coupon.expiresAt),
            maxUses: coupon.maxUses ?? "",
            active: coupon.active !== false,
          }
        : defaults
    )
  }, [coupon, reset])
  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="grid gap-4 sm:grid-cols-2"
    >
      <label className="grid gap-1 text-xs font-semibold">
        Código
        <Input {...register("code")} className="h-11 uppercase" />
      </label>
      <label className="grid gap-1 text-xs font-semibold">
        Tipo
        <Select
          value={discountType}
          onValueChange={(value) =>
            setValue("discountType", value as "PERCENTAGE" | "FIXED")
          }
        >
          <SelectTrigger className="h-11">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="PERCENTAGE">Percentual</SelectItem>
            <SelectItem value="FIXED">Valor fixo</SelectItem>
          </SelectContent>
        </Select>
      </label>
      <label className="grid gap-1 text-xs font-semibold">
        Desconto
        <Controller
          name="discountValue"
          control={control}
          render={({ field }) =>
            discountType === "FIXED" ? (
              <MoneyInput
                value={Number(field.value)}
                onChange={field.onChange}
                className="h-11"
              />
            ) : (
              <Input
                type="number"
                min={0}
                max={100}
                step="0.01"
                value={Number(field.value ?? 0)}
                onChange={(event) => field.onChange(event.target.value)}
                onBlur={field.onBlur}
                name={field.name}
                ref={field.ref}
                className="h-11"
              />
            )
          }
        />
      </label>
      <label className="grid gap-1 text-xs font-semibold">
        Limite de uso
        <Input
          type="number"
          min={1}
          placeholder="Ilimitado"
          {...register("maxUses")}
          className="h-11"
        />
      </label>
      <label className="grid gap-1 text-xs font-semibold">
        Início
        <Input type="date" {...register("startsAt")} className="h-11" />
      </label>
      <label className="grid gap-1 text-xs font-semibold">
        Fim
        <Input type="date" {...register("expiresAt")} className="h-11" />
      </label>
      <label className="grid gap-1 text-xs font-semibold sm:col-span-2">
        Descrição
        <Textarea {...register("description")} rows={3} />
      </label>
      <Controller
        name="active"
        control={control}
        render={({ field }) => (
          <label className="flex items-center gap-3 text-sm sm:col-span-2">
            <Switch checked={field.value} onCheckedChange={field.onChange} />
            Cupom ativo
          </label>
        )}
      />
      {Object.values(errors).length > 0 && (
        <p className="text-xs text-destructive sm:col-span-2">
          {Object.values(errors)[0]?.message as string}
        </p>
      )}
      <div className="flex justify-end gap-2 sm:col-span-2">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit" disabled={pending}>
          {pending ? "Salvando…" : "Salvar cupom"}
        </Button>
      </div>
    </form>
  )
}
