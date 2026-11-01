"use client"

import { Input } from "@/components/ui/input"
import { formatMoney } from "@/lib/pricing"

type MoneyInputProps = {
  name?: string
  value?: number | string | null
  onChange?: (value: number) => void
  onBlur?: () => void
  disabled?: boolean
  "aria-invalid"?: boolean
  className?: string
}

export function MoneyInput({
  name,
  value,
  onChange,
  onBlur,
  disabled,
  "aria-invalid": ariaInvalid,
  className,
}: MoneyInputProps) {
  const numericValue = Number(value ?? 0)
  const cents = Number.isFinite(numericValue)
    ? Math.round(numericValue * 100)
    : 0

  return (
    <Input
      name={name}
      type="text"
      inputMode="numeric"
      value={formatMoney(cents / 100)}
      disabled={disabled}
      aria-invalid={ariaInvalid}
      onBlur={onBlur}
      onChange={(event) => {
        const digits = event.target.value.replace(/\D/g, "")
        onChange?.(Number(digits || 0) / 100)
      }}
      className={className}
    />
  )
}
