"use client"

import { useState } from "react"

import { ApiError } from "@/types/error"
import type { CurrentUser } from "@/types/auth"
import { resendEmailVerification } from "@/services/auth"

export function EmailVerificationCard({ user }: { user: CurrentUser }) {
  const [pending, setPending] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState("")

  async function resend() {
    setPending(true)
    setError("")
    try {
      await resendEmailVerification()
      setSent(true)
    } catch (cause) {
      setError(
        cause instanceof ApiError
          ? cause.message
          : "Não foi possível reenviar o e-mail."
      )
    } finally {
      setPending(false)
    }
  }

  return (
    <section className="mt-8 rounded-2xl border border-primary/30 bg-primary/5 p-5">
      <p className="text-xs font-bold tracking-widest text-primary uppercase">
        Segurança da conta
      </p>
      <h2 className="mt-2 text-xl">Confirme seu e-mail</h2>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">
        Se você ainda não confirmou{" "}
        <strong className="text-foreground">{user.email}</strong>, solicite um
        novo link para concluir a validação.
      </p>
      {sent ? (
        <p className="mt-4 text-sm text-success">
          E-mail de confirmação reenviado. Verifique sua caixa de entrada e o
          spam.
        </p>
      ) : (
        <button
          type="button"
          onClick={() => void resend()}
          disabled={pending}
          className="mt-4 rounded-lg bg-primary px-4 py-2.5 text-sm font-bold text-primary-foreground disabled:opacity-60"
        >
          {pending ? "Enviando…" : "Reenviar e-mail"}
        </button>
      )}
      {error && (
        <p role="alert" className="mt-3 text-sm text-destructive">
          {error}
        </p>
      )}
    </section>
  )
}
