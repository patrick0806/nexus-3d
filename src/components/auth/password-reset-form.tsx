"use client"

import Link from "next/link"
import { useState } from "react"
import { useSearchParams } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import z from "zod"

import { applyApiFieldErrors } from "@/lib/auth-errors"
import { ApiError } from "@/types/error"
import { resetPassword } from "@/services/auth"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"

const passwordResetSchema = z
  .object({
    password: z
      .string()
      .min(12, "A nova senha precisa ter pelo menos 12 caracteres."),
    confirmation: z.string().min(1, "Confirme sua senha."),
  })
  .refine((values) => values.password === values.confirmation, {
    message: "As senhas precisam ser iguais.",
    path: ["confirmation"],
  })

type PasswordResetFormValues = z.infer<typeof passwordResetSchema>

export function PasswordResetForm() {
  const token = useSearchParams().get("token") ?? ""
  const [done, setDone] = useState(false)
  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm<PasswordResetFormValues>({
    resolver: zodResolver(passwordResetSchema),
    mode: "onBlur",
    defaultValues: { password: "", confirmation: "" },
  })

  async function onSubmit({ password }: PasswordResetFormValues) {
    clearErrors("root.server")
    if (!token) {
      setError("root.server", {
        type: "validation",
        message: "O link de redefinição está incompleto ou inválido.",
      })
      return
    }
    try {
      await resetPassword(token, password)
      setDone(true)
    } catch (cause) {
      const error = cause instanceof ApiError ? cause : null
      const applied =
        error &&
        applyApiFieldErrors(error, (field, message) => {
          if (field === "password") setError(field, { type: "server", message })
        })
      if (!applied) {
        setError("root.server", {
          type: "server",
          message:
            error?.message ??
            "Não foi possível redefinir a senha. Tente novamente.",
        })
      }
    }
  }

  if (done)
    return (
      <div className="mt-8 grid gap-4 rounded-xl border border-success/30 bg-success/10 p-4">
        <p className="text-sm leading-6">
          Senha redefinida com sucesso. Agora você já pode entrar na sua conta.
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
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="mt-8 grid gap-5"
      noValidate
    >
      <div className="grid gap-2">
        <label
          htmlFor="new-password"
          className="text-xs font-bold tracking-wider text-muted-foreground uppercase"
        >
          Nova senha
        </label>
        <Input
          id="new-password"
          type="password"
          autoComplete="new-password"
          aria-invalid={!!errors.password}
          {...register("password")}
          className="h-12 rounded-lg border border-border bg-background px-4 text-sm transition-colors outline-none focus:border-primary"
        />
        <span className="text-[11px] text-muted-foreground">
          Use pelo menos 12 caracteres.
        </span>
        {errors.password && (
          <p className="text-xs text-destructive">{errors.password.message}</p>
        )}
      </div>
      <div className="grid gap-2">
        <label
          htmlFor="confirm-new-password"
          className="text-xs font-bold tracking-wider text-muted-foreground uppercase"
        >
          Confirmar nova senha
        </label>
        <Input
          id="confirm-new-password"
          type="password"
          autoComplete="new-password"
          aria-invalid={!!errors.confirmation}
          {...register("confirmation")}
          className="h-12 rounded-lg border border-border bg-background px-4 text-sm transition-colors outline-none focus:border-primary"
        />
        {errors.confirmation && (
          <p className="text-xs text-destructive">
            {errors.confirmation.message}
          </p>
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
        {isSubmitting ? "Salvando…" : "Redefinir senha"}
      </Button>
      <p className="text-center text-sm text-muted-foreground">
        <Link href="/entrar" className="font-bold text-primary hover:underline">
          Voltar para o login
        </Link>
      </p>
    </form>
  )
}
