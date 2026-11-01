"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"

import { ApiError } from "@/types/error"
import { verifyEmail } from "@/services/auth"

export function EmailVerificationPanel() {
  const params = useSearchParams()
  const token = params.get("token") ?? ""
  const [status, setStatus] = useState<
    "loading" | "success" | "error" | "missing"
  >(token ? "loading" : "missing")
  const [message, setMessage] = useState("")

  useEffect(() => {
    if (!token) return
    void verifyEmail(token)
      .then((response) => {
        setStatus("success")
        setMessage(
          response.email
            ? `O e-mail ${response.email} foi confirmado.`
            : "Seu e-mail foi confirmado."
        )
      })
      .catch((cause) => {
        setStatus("error")
        setMessage(
          cause instanceof ApiError
            ? cause.message
            : "Não foi possível confirmar este e-mail."
        )
      })
  }, [token])

  if (status === "loading")
    return (
      <div className="mt-8 rounded-xl border border-border bg-secondary/40 p-4 text-sm text-muted-foreground">
        Confirmando seu e-mail…
      </div>
    )
  if (status === "success")
    return (
      <div className="mt-8 grid gap-4 rounded-xl border border-success/30 bg-success/10 p-4">
        <p className="text-sm leading-6">{message}</p>
        <Link
          href="/conta"
          className="text-sm font-bold text-primary hover:underline"
        >
          Ir para minha conta
        </Link>
      </div>
    )
  if (status === "missing")
    return (
      <div className="mt-8 grid gap-4 rounded-xl border border-border bg-secondary/40 p-4">
        <p className="text-sm leading-6">
          Abra o link de confirmação enviado para o seu e-mail para concluir a
          validação.
        </p>
        <Link
          href="/entrar"
          className="text-sm font-bold text-primary hover:underline"
        >
          Ir para o login
        </Link>
      </div>
    )
  return (
    <div className="mt-8 grid gap-4 rounded-xl border border-destructive/30 bg-destructive/10 p-4">
      <p role="alert" className="text-sm leading-6 text-destructive">
        {message}
      </p>
      <Link
        href="/entrar"
        className="text-sm font-bold text-primary hover:underline"
      >
        Voltar para o login
      </Link>
    </div>
  )
}
