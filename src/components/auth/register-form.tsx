"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { useQueryClient } from "@tanstack/react-query"

import { ApiError } from "@/types/error"
import { sessionQueryKey } from "@/hooks/use-session"
import { signUp } from "@/services/auth"
import { getCurrentUser } from "@/services/users"

import { applyApiFieldErrors } from "@/lib/auth-errors"
import z from "zod"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"

export const registerSchema = z
  .object({
    name: z.string().trim().min(2, "Informe seu nome completo."),

    email: z.email("Informe um e-mail válido."),

    password: z.string().min(8, "A senha precisa ter pelo menos 8 caracteres."),

    confirmPassword: z.string().min(1, "Confirme sua senha."),
  })
  .refine((values) => values.password === values.confirmPassword, {
    message: "As senhas precisam ser iguais.",
    path: ["confirmPassword"],
  })

export type RegisterFormValues = z.infer<typeof registerSchema>

export function RegisterForm() {
  const router = useRouter()
  const queryClient = useQueryClient()

  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    mode: "onBlur",
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  })

  async function onSubmit(values: RegisterFormValues) {
    clearErrors("root.server")

    try {
      await signUp({
        name: values.name,
        email: values.email,
        password: values.password,
      })
      const user = await getCurrentUser()

      queryClient.setQueryData(sessionQueryKey, user)

      router.push("/verificar-email?sent=1")
    } catch (cause) {
      const error = cause instanceof ApiError ? cause : null

      const applied =
        error &&
        applyApiFieldErrors(error, (field, message) => {
          if (field === "name" || field === "email" || field === "password") {
            setError(field, {
              type: "server",
              message,
            })
          }
        })

      if (!applied) {
        setError("root.server", {
          type: "server",
          message:
            error?.message ??
            "Não foi possível criar sua conta. Tente novamente.",
        })
      }
    }
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="mt-8 grid gap-5"
    >
      <div className="grid gap-2">
        <label
          htmlFor="name"
          className="text-xs font-bold tracking-wider text-muted-foreground uppercase"
        >
          Nome
        </label>

        <Input
          id="name"
          autoComplete="name"
          aria-invalid={!!errors.name}
          {...register("name")}
          className="h-12 rounded-lg border border-border bg-background px-4 text-sm transition-colors outline-none focus:border-primary"
        />

        {errors.name && (
          <p className="text-xs text-destructive">{errors.name.message}</p>
        )}
      </div>

      <div className="grid gap-2">
        <label
          htmlFor="email"
          className="text-xs font-bold tracking-wider text-muted-foreground uppercase"
        >
          E-mail
        </label>

        <Input
          id="email"
          type="email"
          autoComplete="email"
          aria-invalid={!!errors.email}
          {...register("email")}
          className="h-12 rounded-lg border border-border bg-background px-4 text-sm transition-colors outline-none focus:border-primary"
        />

        {errors.email && (
          <p className="text-xs text-destructive">{errors.email.message}</p>
        )}
      </div>

      <div className="grid gap-2">
        <label
          htmlFor="password"
          className="text-xs font-bold tracking-wider text-muted-foreground uppercase"
        >
          Senha
        </label>

        <Input
          id="password"
          type="password"
          autoComplete="new-password"
          aria-invalid={!!errors.password}
          {...register("password")}
          className="h-12 rounded-lg border border-border bg-background px-4 text-sm transition-colors outline-none focus:border-primary"
        />

        {errors.password && (
          <p className="text-xs text-destructive">{errors.password.message}</p>
        )}
      </div>

      <div className="grid gap-2">
        <label
          htmlFor="confirmPassword"
          className="text-xs font-bold tracking-wider text-muted-foreground uppercase"
        >
          Confirmar senha
        </label>

        <Input
          id="confirmPassword"
          type="password"
          autoComplete="new-password"
          aria-invalid={!!errors.confirmPassword}
          {...register("confirmPassword")}
          className="h-12 rounded-lg border border-border bg-background px-4 text-sm transition-colors outline-none focus:border-primary"
        />

        {errors.confirmPassword && (
          <p className="text-xs text-destructive">
            {errors.confirmPassword.message}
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
        {isSubmitting ? "Criando conta…" : "Criar minha conta"}
      </Button>

      <p className="text-center text-sm text-muted-foreground">
        Já tem uma conta?{" "}
        <Link href="/entrar" className="font-bold text-primary hover:underline">
          Entrar
        </Link>
      </p>
    </form>
  )
}
