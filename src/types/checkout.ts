import type { ShippingQuote } from "@/types/shipping"

export type PaymentMethod = "PIX" | "BOLETO" | "CREDIT_CARD"

export type CheckoutValues = {
  customerName: string
  customerCpf: string
  customerEmail: string
  customerPhone: string
  zipCode: string
  street: string
  number: string
  complement: string
  neighborhood: string
  city: string
  state: string
  paymentMethod: PaymentMethod
  cardNumber: string
  cardHolderName: string
  cardExpiry: string
  cardCcv: string
}

export type CheckoutStep = 0 | 1 | 2

export type CepAddress = {
  street?: string
  neighborhood?: string
  city?: string
  state?: string
}

export type CheckoutShippingState = {
  options: ShippingQuote[]
  selectedMethod: string | null
}
