type MercadoPagoCardToken = { id: string }
type MercadoPagoPaymentMethod = { id: string }
type MercadoPagoIssuer = { id: number | string }
type MercadoPagoInstance = {
  createCardToken: (
    data: Record<string, string>
  ) => Promise<MercadoPagoCardToken>
  getPaymentMethods: (data: {
    bin: string
  }) => Promise<{ results: MercadoPagoPaymentMethod[] }>
  getIssuers: (data: {
    paymentMethodId: string
    bin: string
  }) => Promise<MercadoPagoIssuer[]>
}

declare global {
  interface Window {
    MercadoPago?: new (publicKey: string) => MercadoPagoInstance
  }
}

export async function tokenizeCheckoutCard(data: Record<string, string>) {
  const publicKey = process.env.NEXT_PUBLIC_MERCADO_PAGO_PUBLIC_KEY
  if (!publicKey)
    throw new Error("A chave pública do Mercado Pago não está configurada.")

  if (!window.MercadoPago) {
    await new Promise<void>((resolve, reject) => {
      const script = document.createElement("script")
      script.src = "https://sdk.mercadopago.com/js/v2"
      script.onload = () => resolve()
      script.onerror = () =>
        reject(new Error("Não foi possível carregar o Mercado Pago."))
      document.head.appendChild(script)
    })
  }

  if (!window.MercadoPago) throw new Error("Mercado Pago indisponível.")
  const mercadoPago = new window.MercadoPago(publicKey)
  const token = await mercadoPago.createCardToken(data)
  const bin = data.cardNumber.slice(0, 8)
  const paymentMethods = await mercadoPago.getPaymentMethods({ bin })
  const paymentMethodId = paymentMethods.results[0]?.id
  if (!paymentMethodId)
    throw new Error("O Mercado Pago não identificou a bandeira do cartão.")
  const issuers = await mercadoPago.getIssuers({ paymentMethodId, bin })
  const issuerId = issuers[0]?.id

  return {
    token,
    paymentMethodId,
    issuerId: issuerId === undefined ? undefined : Number(issuerId),
  }
}
