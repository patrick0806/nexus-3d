
"use client"

import { useCallback, useEffect, useRef, useState } from "react"

import { ShippingCalculator } from "./shipping-calculator"

import {
    quoteMethod,
    readStoredShippingQuote,
    saveStoredShippingQuote,
    shippingItemsSignature,
} from "@/lib/shipping-quote"

import { formatCep } from "@/lib/formats"
import { ShippingQuote } from "@/types/shipping"
import { quoteShipping } from "@/services/shipping-quote"

type ShippingQuoteWidgetProps = {
    items: Array<{ variantId: string | null; quantity: number }>
    scope: "product" | "cart"
    onSelectionChange?: (quote: ShippingQuote | null) => void
    compact?: boolean
}

function getOptionMethod(option: ShippingQuote, index: number) {
    return quoteMethod(option) ?? `frete-${index}`
}

export function ShippingQuoteWidget({
    items,
    scope,
    onSelectionChange,
    compact = false,
}: ShippingQuoteWidgetProps) {
    const itemsSignature = shippingItemsSignature(items)

    const [options, setOptions] = useState<ShippingQuote[]>([])
    const [selectedMethod, setSelectedMethod] = useState<string | null>(null)
    const [initialZipCode, setInitialZipCode] = useState("")
    const [error, setError] = useState("")

    const requestIdRef = useRef(0)
    const onSelectionChangeRef = useRef(onSelectionChange)

    useEffect(() => {
        onSelectionChangeRef.current = onSelectionChange
    }, [onSelectionChange])

    // Recupera uma cotação salva anteriormente.
    useEffect(() => {
        requestIdRef.current++

        const stored = readStoredShippingQuote()

        if (
            !stored ||
            stored.itemsSignature !== itemsSignature ||
            stored.scope !== scope
        ) {
            setOptions([])
            setSelectedMethod(null)
            setInitialZipCode("")
            onSelectionChangeRef.current?.(null)
            return
        }

        const methodExists = stored.options.some(
            (option, index) =>
                getOptionMethod(option, index) === stored.selectedMethod
        )

        const method = methodExists
            ? stored.selectedMethod!
            : stored.options.length
                ? getOptionMethod(stored.options[0], 0)
                : null

        setInitialZipCode(formatCep(stored.zipCode))
        setOptions(stored.options)
        setSelectedMethod(method)

        onSelectionChangeRef.current?.(
            stored.options.find(
                (option, index) => getOptionMethod(option, index) === method
            ) ?? null
        )

        return () => {
            requestIdRef.current++
        }
    }, [itemsSignature, scope])

    // Calcula o frete.
    const handleQuote = useCallback(
        async (zipCode: string) => {
            const requestId = ++requestIdRef.current

            setError("")

            try {
                const nextOptions = await quoteShipping({
                    zipCode,
                    items,
                })

                // Evita aplicar resultados de requisições antigas.
                if (requestId !== requestIdRef.current) return

                if (!nextOptions.length) {
                    setOptions([])
                    setSelectedMethod(null)
                    onSelectionChangeRef.current?.(null)

                    setError("Não encontramos frete para esse CEP.")
                    return
                }

                const nextMethod = getOptionMethod(nextOptions[0], 0)

                setOptions(nextOptions)
                setSelectedMethod(nextMethod)

                onSelectionChangeRef.current?.(nextOptions[0])

                saveStoredShippingQuote({
                    zipCode,
                    itemsSignature,
                    scope,
                    options: nextOptions,
                    selectedMethod: nextMethod,
                    savedAt: new Date().toISOString(),
                })
            } catch (cause) {
                if (requestId !== requestIdRef.current) return

                setOptions([])
                setSelectedMethod(null)
                onSelectionChangeRef.current?.(null)

                setError(
                    cause instanceof Error
                        ? cause.message
                        : "Não foi possível calcular o frete."
                )
            }
        },
        [items, itemsSignature, scope]
    )

    // Seleciona uma modalidade de entrega.
    function handleSelectMethod(method: string) {
        setSelectedMethod(method)

        onSelectionChangeRef.current?.(
            options.find(
                (option, index) => getOptionMethod(option, index) === method
            ) ?? null
        )

        const stored = readStoredShippingQuote()

        if (
            stored?.itemsSignature === itemsSignature &&
            stored.scope === scope
        ) {
            saveStoredShippingQuote({
                ...stored,
                selectedMethod: method,
            })
        }
    }

    return (
        <ShippingCalculator
            scope={scope}
            initialZipCode={initialZipCode}
            options={options}
            selectedMethod={selectedMethod}
            error={error}
            compact={compact}
            disabled={!items.length}
            onCalculate={handleQuote}
            onSelectMethod={handleSelectMethod}
            onZipCodeChange={() => setError("")}
        />
    )
}
