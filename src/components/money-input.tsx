"use client"

import { useState } from "react"

function formatMoney(cents: number) {
  return (cents / 100).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  })
}

export function MoneyInput({
  name,
  defaultValue,
  initiallyEmpty = false,
}: {
  name: string
  defaultValue?: number
  initiallyEmpty?: boolean
}) {
  const [cents, setCents] = useState(
    initiallyEmpty ? null : Math.round((defaultValue ?? 0) * 100)
  )
  return (
    <>
      <input
        type="text"
        inputMode="numeric"
        value={cents == null ? "" : formatMoney(cents)}
        onChange={(event) => {
          const digits = event.target.value.replace(/\D/g, "")
          setCents(Number(digits || 0))
        }}
        className="h-11 rounded-lg border border-border bg-background px-3 text-sm font-normal normal-case outline-none focus:border-primary"
      />
      <input
        type="hidden"
        name={name}
        value={cents == null ? "" : (cents / 100).toFixed(2)}
      />
    </>
  )
}
