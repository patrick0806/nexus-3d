import { apiRequest } from "@/lib/api"
import { quoteShipping } from "@/services/shipping-quote"
import type { CurrentUser } from "@/types/auth"
import type { CepAddress, CheckoutValues } from "@/types/checkout"
import type { Order } from "@/types/order"
import type { ShippingQuote } from "@/types/shipping"

export type CheckoutOrder = Order & {
  totalAmount?: number | string
  items?: Order["items"]
}

export async function getCheckoutUser() {
  return apiRequest<CurrentUser>({ method: "GET", url: "/v1/users/me" })
}

export async function lookupCheckoutCep(zipCode: string) {
  return apiRequest<CepAddress>({
    method: "GET",
    url: `/v1/cep/${zipCode}`,
  })
}

export async function getCheckoutShipping(
  zipCode: string,
  items: Array<{ variantId: string | null; quantity: number }>
) {
  return quoteShipping({ zipCode, items })
}

export async function updateCheckoutProfile(
  currentUser: CurrentUser,
  values: CheckoutValues
) {
  const profile = {
    name: values.customerName.trim(),
    email: values.customerEmail.trim(),
    cpf: values.customerCpf.replace(/\D/g, "") || null,
    birthdate: currentUser.birthdate ?? null,
    phoneNumber: values.customerPhone.replace(/\D/g, "") || null,
  }
  const profileChanged =
    profile.name !== (currentUser.name ?? "") ||
    profile.email !== (currentUser.email ?? "") ||
    profile.cpf !==
      (currentUser.cpf ? currentUser.cpf.replace(/\D/g, "") : null) ||
    profile.phoneNumber !==
      (currentUser.phoneNumber
        ? currentUser.phoneNumber.replace(/\D/g, "")
        : null)

  if (profileChanged)
    await apiRequest({ method: "PATCH", url: "/v1/users/me", data: profile })
}

export async function createCheckoutOrder({
  values,
  items,
  shippingMethod,
  payment,
  couponCode,
  idempotencyKey,
}: {
  values: CheckoutValues
  items: Array<{ variantId: string | null; quantity: number }>
  shippingMethod: string
  payment: Record<string, unknown>
  couponCode?: string
  idempotencyKey: string
}) {
  return apiRequest<CheckoutOrder>({
    method: "POST",
    url: "/v1/orders/checkout",
    headers: { "Idempotency-Key": idempotencyKey },
    data: {
      shippingAddress: {
        recipientName: values.customerName,
        zipCode: values.zipCode.replace(/\D/g, ""),
        street: values.street,
        number: values.number,
        complement: values.complement || undefined,
        neighborhood: values.neighborhood,
        city: values.city,
        state: values.state.toUpperCase(),
      },
      shippingMethod,
      payment,
      items,
      couponCode,
    },
  })
}

export function normalizeShippingOptions(
  options: ShippingQuote[]
): ShippingQuote[] {
  return options.filter(
    (quote) =>
      quote && (quote.method || quote.name || quote.id || quote.amount != null)
  )
}
