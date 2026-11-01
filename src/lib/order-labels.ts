const ORDER_STATUS_LABELS: Record<string, string> = {
    AWAITING_PAYMENT: "Pagamento pendente",
    PENDING_PAYMENT: "Pagamento pendente",
    PAYMENT_PENDING: "Pagamento pendente",
    PROCESSING_PAYMENT: "Processando pagamento",
    PAID: "Pagamento aprovado",
    PAYMENT_APPROVED: "Pagamento aprovado",
    PAYMENT_REJECTED: "Pagamento recusado",
    FAILED: "Falhou",
    COMPLETED: "Concluído",
    CANCELLED: "Cancelado",
    REFUNDED: "Estornado",
    PROCESSING: "Em processamento",
}

const PAYMENT_STATUS_LABELS: Record<string, string> = {
    PENDING: "Aguardando pagamento",
    PAID: "Pago",
    APPROVED: "Aprovado",
    PROCESSING: "Processando",
    FAILED: "Falhou",
    REJECTED: "Recusado",
    CANCELLED: "Cancelado",
    REFUNDED: "Estornado",
}

const PAYMENT_METHOD_LABELS: Record<string, string> = {
    CARD: "Cartão",
    CREDIT_CARD: "Cartão de crédito",
    DEBIT_CARD: "Cartão de débito",
    PIX: "Pix",
    BOLETO: "Boleto bancário",
    MERCADO_PAGO: "Mercado Pago",
}

const SHIPPING_STATUS_LABELS: Record<string, string> = {
    CREATING: "Criando envio",
    PENDING: "Pagamento pendente",
    PAID: "Etiqueta paga",
    GENERATED: "Etiqueta gerada",
    POSTED: "Postado",
    DELIVERED: "Entregue",
    CANCELLED: "Cancelado",
}

function fallbackLabel(value: string) {
    return value
        .replace(/_/g, " ")
        .toLocaleLowerCase("pt-BR")
        .replace(/^\w/, (letter) => letter.toLocaleUpperCase("pt-BR"))
}

function translate(
    value: string | null | undefined,
    labels: Record<string, string>
) {
    if (!value) return "Não informado"
    const normalized = value.toUpperCase()
    return labels[normalized] ?? fallbackLabel(normalized)
}

export function orderStatusLabel(value: string | null | undefined) {
    return translate(value, ORDER_STATUS_LABELS)
}

export function paymentStatusLabel(value: string | null | undefined) {
    return translate(value, PAYMENT_STATUS_LABELS)
}

export function paymentMethodLabel(value: string | null | undefined) {
    return translate(value, PAYMENT_METHOD_LABELS)
}

export function shippingStatusLabel(value: string | null | undefined) {
    return translate(value, SHIPPING_STATUS_LABELS)
}
