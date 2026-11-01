"use client"

import Link from "next/link"
import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import z from "zod"

import { applyApiFieldErrors } from "@/lib/auth-errors"
import { ApiError } from "@/types/error"
import { requestPasswordRecovery } from "@/services/auth"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"

const passwordRecoverySchema = z.object({
  email: z.email("Informe um e-mail válido."),
})

type PasswordRecoveryFormValues = z.infer<typeof passwordRecoverySchema>

export function PasswordRecoveryForm({
  initialEmail = "",
  accountMode = false,
}: {
  initialEmail?: string
  accountMode?: boolean
}) {
  const [sent, setSent] = useState(false)
  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm<PasswordRecoveryFormValues>({
    resolver: zodResolver(passwordRecoverySchema),
    mode: "onBlur",
    defaultValues: { email: initialEmail },
  })

  async function onSubmit({ email }: PasswordRecoveryFormValues) {
    clearErrors("root.server")
    try {
      await requestPasswordRecovery(email)
      setSent(true)
    } catch (cause) {
      const error = cause instanceof ApiError ? cause : null
      const applied =
        error &&
        applyApiFieldErrors(error, (field, message) => {
          if (field === "email") setError(field, { type: "server", message })
        })
      if (!applied) {
        setError("root.server", {
          type: "server",
          message:
            error?.message ??
            "Não foi possível solicitar a redefinição. Tente novamente.",
        })
      }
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
          href="/entrar"
          className="text-sm font-bold text-primary hover:underline"
        >
          Voltar para o login
        </Link>
      </div>
    )

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="mt-8 grid gap-5"
      noValidate
    >
      <div className="grid gap-2">
        <label
          htmlFor="recovery-email"
          className="text-xs font-bold tracking-wider text-muted-foreground uppercase"
        >
          E-mail
        </label>
        <Input
          id="recovery-email"
          type="email"
          autoComplete="email"
          aria-invalid={!!errors.email}
          placeholder="voce@exemplo.com"
          {...register("email")}
          className="h-12 rounded-lg border border-border bg-background px-4 text-sm transition-colors outline-none focus:border-primary"
        />
        {errors.email && (
          <p className="text-xs text-destructive">{errors.email.message}</p>
        )}
      </div>
      {errors.root?.server && (
        <p
          role="alert"
          className="rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive"
        >
          {errors.root.server.message}
        </p>
      )}
      <Button
        type="submit"
        disabled={isSubmitting}
        className="h-12 rounded-lg bg-primary text-sm font-bold text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-wait disabled:opacity-60"
      >
        {isSubmitting ? "Enviando…" : "Enviar link de redefinição"}
      </Button>
      {!accountMode && (
        <p className="text-center text-sm text-muted-foreground">
          <Link
            href="/entrar"
            className="font-bold text-primary hover:underline"
          >
            Voltar para o login
          </Link>
        </p>
      )}
    </form>
  )
}
