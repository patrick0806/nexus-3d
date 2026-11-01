
"use client"

import { useEffect } from "react"
import { Controller, useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"

import { formatCep } from "@/lib/formats"
import { formatMoney } from "@/lib/pricing"
import {
    quoteAmount,
    quoteMethod,
} from "@/lib/shipping-quote"
import { ShippingQuote } from "@/types/shipping"


import { z } from "zod"
import { onlyDigits, isValidCep } from "@/lib/formats"

const shippingSchema = z.object({
    zipCode: z
        .string()
        .transform(onlyDigits)
        .refine(isValidCep, "Informe um CEP válido."),
})

type ShippingFormData = z.infer<typeof shippingSchema>

type ShippingCalculatorProps = {
    scope: "product" | "cart"
    initialZipCode?: string
    options: ShippingQuote[]
    selectedMethod: string | null,
    disabled?: boolean
    error?: string
    compact?: boolean
    onCalculate: (zipCode: string) => Promise<void>
    onSelectMethod: (method: string) => void
    onZipCodeChange?: () => void
}

function getOptionMethod(option: ShippingQuote, index: number) {
    return quoteMethod(option) ?? `frete-${index}`
}

export function ShippingCalculator({
    scope,
    initialZipCode = "",
    options,
    selectedMethod,
    error,
    compact = false,
    disabled = false,
    onCalculate,
    onSelectMethod,
    onZipCodeChange,
}: ShippingCalculatorProps) {
    const {
        control,
        handleSubmit,
        reset,
        formState: { isSubmitting, errors },
    } = useForm<ShippingFormData>({
        resolver: zodResolver(shippingSchema),
        defaultValues: {
            zipCode: initialZipCode,
        },
    })

    useEffect(() => {
        reset({ zipCode: initialZipCode })
    }, [initialZipCode, reset])

    async function onSubmit(data: ShippingFormData) {
        await onCalculate(data.zipCode)
    }

    return (
        <section
            className={`mt-8 w-full max-w-full min-w-0 overflow-hidden rounded-2xl border border-border bg-card ${compact ? "p-4" : "p-6"
                }`}
        >
            <p className="text-xs font-bold tracking-widest text-primary uppercase">
                Calcule seu frete
            </p>

            <form
                onSubmit={handleSubmit(onSubmit)}
                noValidate
                className={
                    compact
                        ? "mt-4 grid min-w-0 grid-cols-1 gap-3"
                        : "mt-4 grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1fr)_auto]"
                }
            >
                <label
                    htmlFor={`shipping-cep-${scope}`}
                    className="grid gap-2 text-xs font-bold tracking-wider text-muted-foreground uppercase"
                >
                    CEP

                    <Controller
                        name="zipCode"
                        control={control}
                        render={({ field }) => (
                            <input
                                {...field}
                                id={`shipping-cep-${scope}`}
                                value={field.value ?? ""}
                                onChange={(event) => {
                                    field.onChange(formatCep(event.target.value))
                                    onZipCodeChange?.()
                                }}
                                placeholder="00000-000"
                                inputMode="numeric"
                                autoComplete="postal-code"
                                aria-invalid={!!errors.zipCode}
                                className="h-11 rounded-lg border border-border bg-background px-3 text-sm font-normal normal-case outline-none focus:border-primary"
                            />
                        )}
                    />
                </label>

                <button
                    type="submit"
                    disabled={isSubmitting || disabled}
                    className={`h-11 w-full rounded-lg border border-primary px-4 text-sm font-bold text-primary hover:bg-primary/10 disabled:cursor-wait disabled:opacity-60 ${compact ? "" : "sm:w-auto sm:self-end"
                        }`}
                >
                    {isSubmitting ? "Calculando…" : "Calcular frete"}
                </button>
            </form>

            {(errors.zipCode || error) && (
                <p role="alert" className="mt-3 text-xs text-destructive">
                    {errors.zipCode?.message ?? error}
                </p>
            )}

            {options.length > 0 && (
                <div className="mt-5 grid gap-2">
                    {options.map((option, index) => {
                        const method = getOptionMethod(option, index)

                        return (
                            <label
                                key={`${method}-${option.providerServiceId ?? index}`}
                                className={`flex cursor-pointer items-center justify-between gap-4 rounded-xl border p-3 ${selectedMethod === method
                                    ? "border-primary bg-primary/5"
                                    : "border-border"
                                    }`}
                            >
                                <span className="flex items-center gap-3">
                                    <input
                                        type="radio"
                                        name={`shipping-${scope}`}
                                        checked={selectedMethod === method}
                                        onChange={() => onSelectMethod(method)}
                                        className="accent-primary"
                                    />

                                    <span>
                                        <span className="block text-sm font-semibold">
                                            {method}
                                        </span>

                                        {option.estimatedDays && (
                                            <span className="block text-xs text-muted-foreground">
                                                Entrega em até {option.estimatedDays} dias
                                            </span>
                                        )}
                                    </span>
                                </span>

                                <strong className="text-sm">
                                    {formatMoney(quoteAmount(option))}
                                </strong>
                            </label>
                        )
                    })}
                </div>
            )}

            {options.length > 0 && selectedMethod && (
                <p className="mt-3 text-xs text-muted-foreground">
                    Frete selecionado: {selectedMethod} ·{" "}
                    {formatMoney(
                        quoteAmount(
                            options.find(
                                (option, index) =>
                                    getOptionMethod(option, index) === selectedMethod
                            ) ?? options[0]
                        )
                    )}
                </p>
            )}
        </section>
    )
}
