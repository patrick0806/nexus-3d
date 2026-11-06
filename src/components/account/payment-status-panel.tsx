"use client"

type PaymentStatusPanelProps = {
  status?: string
  paymentStatus?: string
  pix?: {
    payload?: string | null
    encodedImage?: string | null
  } | null
  boleto?: {
    barcode?: string | null
    digitableLine?: string | null
    url?: string | null
  } | null
}

export function PaymentStatusPanel({
  status,
  paymentStatus,
  pix,
  boleto,
}: PaymentStatusPanelProps) {
  const normalizedPaymentStatus = paymentStatus?.toUpperCase()
  if (
    normalizedPaymentStatus === "PAID" ||
    status === "PAID" ||
    status === "COMPLETED"
  ) {
    return (
      <div className="mt-6 rounded-xl border border-primary/25 bg-primary/10 p-4">
        <p className="font-bold text-primary">Pagamento confirmado</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Seu pedido está sendo processado.
        </p>
      </div>
    )
  }

  if (
    normalizedPaymentStatus === "FAILED" ||
    normalizedPaymentStatus === "CANCELLED" ||
    status === "CANCELLED"
  ) {
    return (
      <div className="mt-6 rounded-xl border border-destructive/30 bg-destructive/10 p-4">
        <p className="font-bold text-destructive">Pagamento não aprovado</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Confira o pedido ou tente realizar uma nova compra.
        </p>
      </div>
    )
  }

  return (
    <div className="mt-6 rounded-xl border border-primary/20 bg-primary/5 p-4">
      <p className="font-bold">Pagamento pendente</p>
      {pix?.payload && (
        <>
          <p className="mt-2 text-sm text-muted-foreground">Pague com Pix:</p>
          {pix.encodedImage && (
            <img
              src={`data:image/png;base64,${pix.encodedImage}`}
              alt="QR Code Pix"
              className="mx-auto mt-4 h-48 w-48"
            />
          )}
          <p className="mt-3 rounded-lg bg-background p-3 text-xs break-all text-muted-foreground">
            {pix.payload}
          </p>
          <button
            type="button"
            onClick={() => void navigator.clipboard?.writeText(pix.payload!)}
            className="mt-3 w-full rounded-lg border border-primary/40 px-4 py-2 text-sm font-bold text-primary"
          >
            Copiar código Pix
          </button>
        </>
      )}
      {(boleto?.digitableLine || boleto?.barcode) && (
        <>
          <p className="mt-2 text-sm text-muted-foreground">
            Pague o boleto bancário:
          </p>
          <p className="mt-3 rounded-lg bg-background p-3 text-xs break-all text-muted-foreground">
            {boleto.digitableLine ?? boleto.barcode}
          </p>
          <button
            type="button"
            onClick={() =>
              void navigator.clipboard?.writeText(
                boleto.digitableLine ?? boleto.barcode ?? ""
              )
            }
            className="mt-3 w-full rounded-lg border border-primary/40 px-4 py-2 text-sm font-bold text-primary"
          >
            Copiar código do boleto
          </button>
          {boleto.url && (
            <a
              href={boleto.url}
              target="_blank"
              rel="noreferrer"
              className="mt-3 flex justify-center rounded-lg bg-primary px-4 py-2 text-sm font-bold text-primary-foreground"
            >
              Abrir boleto
            </a>
          )}
        </>
      )}
      {!pix?.payload && !boleto?.digitableLine && !boleto?.barcode && (
        <p className="mt-1 text-sm text-muted-foreground">
          A cobrança ainda está sendo gerada. Esta página será atualizada
          automaticamente.
        </p>
      )}
    </div>
  )
}
