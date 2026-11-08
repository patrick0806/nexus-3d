"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useEffect, useRef, useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { useQueryClient } from "@tanstack/react-query"
import QRCode from "qrcode"
import axios from "axios"
import z from "zod"

import { ApiError } from "@/types/error"
import { sessionQueryKey } from "@/hooks/use-session"
import { getCurrentUser } from "@/services/users"
import {
  confirmAdminMfa,
  enrollAdminMfa,
  signIn,
  signOut,
  verifyMfa,
  verifyMfaRecovery,
  type MfaEnrollment,
} from "@/services/auth"
import { applyApiFieldErrors } from "@/lib/auth-errors"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp"

const loginSchema = z.object({
  email: z.email("Informe um e-mail válido."),
  password: z.string().min(1, "Informe sua senha."),
})
export type LoginFormValues = z.infer<typeof loginSchema>
type MfaStep = "login" | "setup" | "verify" | "recovery"

function errorMessage(cause: unknown, fallback: string) {
  if (cause instanceof ApiError) return cause.message
  if (axios.isAxiosError(cause)) {
    const message = cause.response?.data?.message
    if (typeof message === "string") return message
    if (cause.response?.status === 429)
      return "Muitas tentativas. Aguarde antes de tentar novamente."
  }
  return fallback
}

export function LoginForm() {
  const router = useRouter()
  const queryClient = useQueryClient()
  const [step, setStep] = useState<MfaStep>("login")
  const [enrollment, setEnrollment] = useState<MfaEnrollment | null>(null)
  const [otp, setOtp] = useState("")
  const [recoveryCode, setRecoveryCode] = useState("")
  const [recoveryCodes, setRecoveryCodes] = useState<string[] | null>(null)
  const [mfaError, setMfaError] = useState("")
  const [mfaSubmitting, setMfaSubmitting] = useState(false)
  const [mfaComplete, setMfaComplete] = useState(false)
  const qrCanvasRef = useRef<HTMLCanvasElement>(null)
  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    mode: "onBlur",
    defaultValues: { email: "", password: "" },
  })

  useEffect(() => {
    if (step === "setup" && enrollment && qrCanvasRef.current)
      void QRCode.toCanvas(qrCanvasRef.current, enrollment.otpauthUri, {
        width: 220,
        margin: 2,
        errorCorrectionLevel: "M",
      })
  }, [enrollment, step])

  async function finishLogin() {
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
  }

  async function onSubmit(values: LoginFormValues) {
    clearErrors("root.server")
    try {
      const result = await signIn(values)
      if (result.mfaSetupRequired) {
        setEnrollment(await enrollAdminMfa())
        setStep("setup")
        return
      }
      if (result.mfaRequired) {
        setStep("verify")
        return
      }
      await finishLogin()
    } catch (cause) {
      const error = cause instanceof ApiError ? cause : null
      const applied =
        error &&
        applyApiFieldErrors(error, (field, message) => {
          if (field === "email" || field === "password")
            setError(field, { type: "server", message })
        })
      if (!applied)
        setError("root.server", {
          type: "server",
          message: errorMessage(
            cause,
            "Não foi possível realizar o login. Tente novamente."
          ),
        })
    }
  }

  async function submitMfa() {
    if (otp.length !== 6) {
      setMfaError("Informe o código de seis dígitos.")
      return
    }
    setMfaSubmitting(true)
    setMfaError("")
    try {
      const result =
        step === "setup" ? await confirmAdminMfa(otp) : await verifyMfa(otp)
      setOtp("")
      if (result.recoveryCodes?.length) {
        setRecoveryCodes(result.recoveryCodes)
        setEnrollment(null)
        setMfaComplete(true)
      } else await finishLogin()
    } catch (cause) {
      setMfaError(
        errorMessage(
          cause,
          "Código inválido. Confira o aplicativo e tente novamente."
        )
      )
    } finally {
      setMfaSubmitting(false)
    }
  }

  async function submitRecovery() {
    if (!recoveryCode.trim()) {
      setMfaError("Informe um código de recuperação.")
      return
    }
    setMfaSubmitting(true)
    setMfaError("")
    try {
      await verifyMfaRecovery(recoveryCode.trim())
      await finishLogin()
    } catch (cause) {
      setMfaError(errorMessage(cause, "Código de recuperação inválido."))
    } finally {
      setMfaSubmitting(false)
    }
  }

  async function returnToLogin() {
    try {
      await signOut()
    } finally {
      queryClient.removeQueries({ queryKey: sessionQueryKey })
      router.push("/entrar")
    }
  }

  if (mfaComplete && recoveryCodes) {
    return (
      <div className="mt-8 grid gap-5">
        <div>
          <p className="text-sm font-semibold">Autenticador ativado</p>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Guarde estes códigos de recuperação. Eles só serão exibidos agora.
          </p>
        </div>
        <div className="rounded-xl border border-primary/30 bg-primary/5 p-4">
          <code className="block font-mono text-sm whitespace-pre-wrap">
            {recoveryCodes.join("\n")}
          </code>
          <button
            type="button"
            className="mt-4 text-sm font-semibold text-primary hover:underline"
            onClick={() =>
              void navigator.clipboard.writeText(recoveryCodes.join("\n"))
            }
          >
            Copiar códigos
          </button>
        </div>
        <Button
          type="button"
          onClick={() => void finishLogin()}
          className="h-12 rounded-lg bg-primary text-sm font-bold text-primary-foreground"
        >
          Continuar para o painel
        </Button>
        <button
          type="button"
          className="text-sm font-semibold text-muted-foreground hover:text-primary"
          onClick={() => void returnToLogin()}
        >
          Voltar ao login
        </button>
      </div>
    )
  }

  if (step !== "login") {
    const setup = step === "setup"
    return (
      <div className="mt-8 grid gap-5">
        <div>
          <p className="text-sm font-semibold">
            {setup ? "Configure o autenticador" : "Verificação em duas etapas"}
          </p>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            {setup
              ? "Escaneie o QR Code com o Google Authenticator e informe o código exibido."
              : step === "recovery"
                ? "Informe um dos códigos de recuperação que você guardou."
                : "Informe o código de seis dígitos do seu aplicativo autenticador."}
          </p>
        </div>
        {setup && enrollment && (
          <div className="grid justify-items-center gap-4 rounded-xl border border-border bg-background p-4">
            <canvas
              ref={qrCanvasRef}
              aria-label="QR Code para configurar o autenticador"
            />
            <p className="max-w-full text-center font-mono text-xs break-all text-muted-foreground">
              Chave manual: {enrollment.secret}
            </p>
          </div>
        )}
        {step === "recovery" ? (
          <Input
            value={recoveryCode}
            onChange={(event) => setRecoveryCode(event.target.value)}
            placeholder="ABC23-DEFGH"
            autoComplete="one-time-code"
            autoFocus
          />
        ) : (
          <InputOTP
            maxLength={6}
            value={otp}
            onChange={setOtp}
            autoFocus
            onComplete={() => void submitMfa()}
            aria-label="Código de autenticação"
          >
            <InputOTPGroup className="mx-auto">
              {Array.from({ length: 6 }, (_, index) => (
                <InputOTPSlot key={index} index={index} className="size-11" />
              ))}
            </InputOTPGroup>
          </InputOTP>
        )}
        {mfaError && (
          <p role="alert" className="text-sm text-destructive">
            {mfaError}
          </p>
        )}
        {mfaComplete ? (
          <Button
            type="button"
            onClick={() => void finishLogin()}
            className="h-12 rounded-lg bg-primary text-sm font-bold text-primary-foreground"
          >
            Acessar painel
          </Button>
        ) : (
          <Button
            type="button"
            disabled={mfaSubmitting}
            onClick={() =>
              void (step === "recovery" ? submitRecovery() : submitMfa())
            }
            className="h-12 rounded-lg bg-primary text-sm font-bold text-primary-foreground"
          >
            {mfaSubmitting
              ? "Verificando…"
              : setup
                ? "Ativar autenticador"
                : "Continuar"}
          </Button>
        )}
        {!setup && step === "verify" && (
          <button
            type="button"
            className="text-sm font-semibold text-primary hover:underline"
            onClick={() => {
              setStep("recovery")
              setMfaError("")
            }}
          >
            Usar código de recuperação
          </button>
        )}
        {step === "recovery" && (
          <button
            type="button"
            className="text-sm font-semibold text-primary hover:underline"
            onClick={() => {
              setStep("verify")
              setMfaError("")
            }}
          >
            Voltar para o código do aplicativo
          </button>
        )}
        <Link
          href="/entrar"
          className="text-center text-sm text-muted-foreground hover:text-primary"
        >
          Voltar para o login
        </Link>
      </div>
    )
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
        <Input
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
      <Button
        type="submit"
        disabled={isSubmitting}
        className="h-12 rounded-lg bg-primary text-sm font-bold text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-wait disabled:opacity-60"
      >
        {isSubmitting ? "Entrando…" : "Entrar na Geeknizado"}
      </Button>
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
