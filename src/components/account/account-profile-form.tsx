"use client"

import { useMemo, useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { useQueryClient } from "@tanstack/react-query"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { formatCpf, formatPhone, isValidCpf, isValidPhone } from "@/lib/formats"
import { apiRequest } from "@/lib/api"
import { ApiError } from "@/types/error"
import type { CurrentUser } from "@/types/auth"
import { sessionQueryKey } from "@/hooks/use-session"

const profileSchema = z.object({
  name: z.string().trim().min(2, "Informe seu nome completo."),
  email: z.email("Informe um e-mail válido."),
  cpf: z.string().refine(isValidCpf, "Informe um CPF válido."),
  phoneNumber: z.string().refine(isValidPhone, "Informe um telefone válido."),
})

type ProfileFormValues = z.infer<typeof profileSchema>

export function AccountProfileForm({ user }: { user: CurrentUser }) {
  const queryClient = useQueryClient()
  const [saved, setSaved] = useState(false)
  const [serverError, setServerError] = useState("")
  const initialValues = useMemo<ProfileFormValues>(
    () => ({
      name: user.name ?? "",
      email: user.email ?? "",
      cpf: user.cpf ? formatCpf(user.cpf) : "",
      phoneNumber: user.phoneNumber ? formatPhone(user.phoneNumber) : "",
    }),
    [user]
  )
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    mode: "onBlur",
    values: initialValues,
  })

  async function submit(values: ProfileFormValues) {
    setSaved(false)
    setServerError("")
    try {
      const updatedUser = await apiRequest<CurrentUser>({
        method: "PATCH",
        url: "/v1/users/me",
        data: {
          name: values.name.trim(),
          email: values.email.trim(),
          cpf: values.cpf.replace(/\D/g, ""),
          phoneNumber: values.phoneNumber.replace(/\D/g, ""),
          birthdate: user.birthdate ?? null,
        },
      })
      queryClient.setQueryData(sessionQueryKey, updatedUser)
      setSaved(true)
    } catch (cause) {
      setServerError(
        cause instanceof ApiError
          ? cause.message
          : "Não foi possível salvar seus dados. Tente novamente."
      )
    }
  }

  return (
    <section className="mt-10 rounded-2xl border border-border bg-card p-6">
      <div>
        <p className="text-xs font-bold tracking-widest text-primary uppercase">
          Dados pessoais
        </p>
        <h2 className="mt-1 text-2xl">Seu perfil</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Mantenha seus dados atualizados para agilizar suas próximas compras.
        </p>
      </div>
      <form
        onSubmit={handleSubmit(submit)}
        noValidate
        className="mt-6 grid gap-4 sm:grid-cols-2"
      >
        <ProfileField
          id="account-name"
          label="Nome completo"
          error={errors.name?.message}
          {...register("name")}
        />
        <ProfileField
          id="account-email"
          label="E-mail"
          type="email"
          inputMode="email"
          error={errors.email?.message}
          {...register("email")}
        />
        <ProfileField
          id="account-cpf"
          label="CPF"
          inputMode="numeric"
          error={errors.cpf?.message}
          {...register("cpf", {
            onChange: (event) =>
              setValue("cpf", formatCpf(event.target.value), {
                shouldDirty: true,
                shouldValidate: true,
              }),
          })}
        />
        <ProfileField
          id="account-phone"
          label="Telefone"
          inputMode="tel"
          error={errors.phoneNumber?.message}
          {...register("phoneNumber", {
            onChange: (event) =>
              setValue("phoneNumber", formatPhone(event.target.value), {
                shouldDirty: true,
                shouldValidate: true,
              }),
          })}
        />
        {serverError && (
          <p role="alert" className="text-sm text-destructive sm:col-span-2">
            {serverError}
          </p>
        )}
        {saved && (
          <p className="text-sm text-success sm:col-span-2">
            Dados atualizados com sucesso.
          </p>
        )}
        <div className="sm:col-span-2">
          <Button type="submit" size="lg" disabled={isSubmitting || !isDirty}>
            {isSubmitting ? "Salvando…" : "Salvar dados"}
          </Button>
        </div>
      </form>
    </section>
  )
}

type ProfileFieldProps = React.ComponentProps<typeof Input> & {
  label: string
  error?: string
}

function ProfileField({ id, label, error, ...props }: ProfileFieldProps) {
  return (
    <label
      htmlFor={id}
      className="grid gap-2 text-xs font-bold tracking-wider text-muted-foreground uppercase"
    >
      {label}
      <Input
        id={id}
        aria-invalid={Boolean(error)}
        className="h-11 bg-background font-normal normal-case"
        {...props}
      />
      {error && (
        <span className="text-xs font-normal text-destructive normal-case">
          {error}
        </span>
      )}
    </label>
  )
}
