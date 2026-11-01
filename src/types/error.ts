export type ApiErrorDetail = {
    message: string
    additionalProperties: Array<Record<string, unknown>>
}

export type ApiErrorBody = {
    timestamp?: string
    status?: number
    error?: string
    path?: string
    transactionId?: string | null
    message?: string
    details?: ApiErrorDetail[]
}

export class ApiError extends Error {
    readonly status?: number
    readonly transactionId?: string | null
    readonly details: ApiErrorDetail[]
    readonly path?: string

    constructor(body: ApiErrorBody, fallbackStatus?: number) {
        super(
            body.message ?? body.error ?? "Não foi possível concluir a solicitação."
        )
        this.name = "ApiError"
        this.status = body.status ?? fallbackStatus
        this.transactionId = body.transactionId
        this.details = body.details ?? []
        this.path = body.path
    }
}