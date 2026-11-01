
import type { ApiError } from "@/types/error"

export type ApiField = "name" | "email" | "password"

export function applyApiFieldErrors(
    error: ApiError,
    setFieldError: (field: ApiField, message: string) => void
): boolean {
    let applied = false

    for (const detail of error.details) {
        for (const item of detail.additionalProperties) {
            const field =
                typeof item.name === "string"
                    ? item.name
                    : typeof item.field === "string"
                        ? item.field
                        : null

            const message =
                typeof item.reason === "string"
                    ? item.reason
                    : detail.message

            if (
                field === "name" ||
                field === "email" ||
                field === "password"
            ) {
                setFieldError(field, message)
                applied = true
            }
        }
    }

    return applied
}
