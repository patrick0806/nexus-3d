"use client"

import { useState } from "react"
import Link from "next/link"

import { apiRequest } from "@/lib/api"
import { ApiError } from "@/types/error"

export function PasswordRecoveryForm({
    initialEmail = "",
    accountMode = false,
}: {
    initialEmail?: string
    accountMode?: boolean
}) {
    const [email, setEmail] = useState(initialEmail)
    const [pending, setPending] = useState(false)
    const [sent, setSent] = useState(false)
    const [error, setError] = useState("")

    async function submit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault()
        setPending(true)
        setError("")
        try {
            await apiRequest({
                method: "POST",
                url: "/auth/password/forgot",
                data: { email },
            })
            setSent(true)
        } catch (cause) {
            setError(
                cause instanceof ApiError
                    ? cause.message
                    : "Não foi possível solicitar a redefinição."
            )
        } finally {
            setPending(false)
        }
    }

    if (sent)
        return (
            <div className="mt-8 grid gap-4 rounded-xl border border-success/30 bg-success/10 p-4">
                <p className="text-sm leading-6 text-foreground">
                    Se existir uma conta com este e-mail, enviaremos um link para criar
                    uma nova senha. Verifique também a caixa de spam.
                </p>
                <Link
                    href="/login"
                    className="text-sm font-bold text-primary hover:underline"
                >
                    Voltar para o login
                </Link>
            </div>
        )

    return (
        <form onSubmit={submit} className="mt-8 grid gap-5" noValidate>
            <label
                className="grid gap-2 text-xs font-bold tracking-wider text-muted-foreground uppercase"
                htmlFor="recovery-email"
            >
                E-mail
                <input
                    id="recovery-email"
                    type="email"
                    required
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="voce@exemplo.com"
                    className="h-12 rounded-lg border border-border bg-background px-4 text-sm font-normal normal-case transition-colors outline-none focus:border-primary"
                />
            </label>
            {error && (
                <p
                    role="alert"
                    className="rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive"
                >
                    {error}
                </p>
            )}
            <button
                disabled={pending}
                className="h-12 rounded-lg bg-primary text-sm font-bold text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-wait disabled:opacity-60"
            >
                {pending ? "Enviando…" : "Enviar link de redefinição"}
            </button>
            {!accountMode && (
                <p className="text-center text-sm text-muted-foreground">
                    <Link
                        href="/login"
                        className="font-bold text-primary hover:underline"
                    >
                        Voltar para o login
                    </Link>
                </p>
            )}
        </form>
    )
}
