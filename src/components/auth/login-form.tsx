"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { useQueryClient } from "@tanstack/react-query"

import { ApiError } from "@/types/error"
import { sessionQueryKey } from "@/hooks/use-session"
import { getCurrentUser } from "@/services/users"
import { signIn } from "@/services/auth"

import { applyApiFieldErrors } from "@/lib/auth-errors"
import z from "zod"

const loginSchema = z.object({
    email: z.email("Informe um e-mail válido."),
    password: z.string().min(1, "Informe sua senha."),
})

export type LoginFormValues = z.infer<typeof loginSchema>

export function LoginForm() {
    const router = useRouter()
    const queryClient = useQueryClient()

    const {
        register,
        handleSubmit,
        setError,
        clearErrors,
        formState: { errors, isSubmitting },
    } = useForm<LoginFormValues>({
        resolver: zodResolver(loginSchema),
        mode: "onBlur",
        defaultValues: {
            email: "",
            password: "",
        },
    })

    async function onSubmit(values: LoginFormValues) {
        clearErrors("root.server")

        try {
            await signIn(values)
            const user = await getCurrentUser()

            queryClient.setQueryData(sessionQueryKey, user)

            const requestedPath = new URLSearchParams(window.location.search).get(
                "next"
            )

            const nextPath =
                requestedPath?.startsWith("/") &&
                    !requestedPath.startsWith("//") &&
                    !requestedPath.startsWith("/\\")
                    ? requestedPath
                    : null

            const roles = [user.role, ...(user.roles ?? [])].map((role) =>
                role?.toUpperCase()
            )

            router.push(
                roles.includes("ADMIN") || roles.includes("ROLE_ADMIN")
                    ? "/admin"
                    : (nextPath ?? "/conta")
            )
        } catch (cause) {
            const error = cause instanceof ApiError ? cause : null

            const applied =
                error &&
                applyApiFieldErrors(error, (field, message) => {
                    if (field === "email" || field === "password") {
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
                        "Não foi possível realizar o login. Tente novamente.",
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
                    htmlFor="email"
                    className="text-xs font-bold tracking-wider text-muted-foreground uppercase"
                >
                    E-mail
                </label>

                <input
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
                <div className="flex items-center justify-between gap-3">
                    <label
                        htmlFor="password"
                        className="text-xs font-bold tracking-wider text-muted-foreground uppercase"
                    >
                        Senha
                    </label>

                    <Link
                        href="/recuperar-senha"
                        className="text-xs font-bold text-primary hover:underline"
                    >
                        Esqueci minha senha
                    </Link>
                </div>

                <input
                    id="password"
                    type="password"
                    autoComplete="current-password"
                    aria-invalid={!!errors.password}
                    {...register("password")}
                    className="h-12 rounded-lg border border-border bg-background px-4 text-sm transition-colors outline-none focus:border-primary"
                />

                {errors.password && (
                    <p className="text-xs text-destructive">{errors.password.message}</p>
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

            <button
                type="submit"
                disabled={isSubmitting}
                className="h-12 rounded-lg bg-primary text-sm font-bold text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-wait disabled:opacity-60"
            >
                {isSubmitting ? "Entrando…" : "Entrar na Geeknizado"}
            </button>

            <p className="text-center text-sm text-muted-foreground">
                Ainda não tem conta?{" "}
                <Link
                    href="/criar-conta"
                    className="font-bold text-primary hover:underline"
                >
                    Criar conta
                </Link>
            </p>
        </form>
    )
}
