"use client"

import { useEffect } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { formatCep } from "@/lib/formats"

const schema = z.object({
  recipientName: z.string().min(1),
  zipCode: z.string().min(8),
  street: z.string().min(1),
  number: z.string().min(1),
  complement: z.string(),
  neighborhood: z.string().min(1),
  city: z.string().min(1),
  state: z.string().min(2).max(2),
})
type Values = z.infer<typeof schema>

export function AdminOrderAddressForm({
  initial,
  pending,
  lookupStatus,
  onLookup,
  onSubmit,
  onCancel,
}: {
  initial: Values
  pending?: boolean
  lookupStatus: "idle" | "loading" | "error"
  onLookup: (zip: string) => void
  onSubmit: (values: Values) => Promise<void>
  onCancel: () => void
}) {
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<Values>({ resolver: zodResolver(schema), defaultValues: initial })
  const zip = watch("zipCode")
  useEffect(() => {
    setValue("zipCode", formatCep(zip))
  }, [zip, setValue])
  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="grid gap-3 sm:grid-cols-2"
    >
      <label className="grid gap-1 text-xs font-semibold sm:col-span-2">
        Destinatário
        <Input {...register("recipientName")} />
      </label>
      <label className="grid gap-1 text-xs font-semibold">
        CEP
        <Input {...register("zipCode")} onBlur={() => onLookup(zip)} />
      </label>
      {lookupStatus === "loading" && (
        <p className="self-end text-xs text-muted-foreground">
          Buscando endereço…
        </p>
      )}
      {lookupStatus === "error" && (
        <p className="self-end text-xs text-destructive">
          Não foi possível buscar o CEP. Preencha manualmente.
        </p>
      )}
      <label className="grid gap-1 text-xs font-semibold sm:col-span-2">
        Rua
        <Input {...register("street")} />
      </label>
      <label className="grid gap-1 text-xs font-semibold">
        Número
        <Input {...register("number")} />
      </label>
      <label className="grid gap-1 text-xs font-semibold">
        Complemento
        <Input {...register("complement")} />
      </label>
      <label className="grid gap-1 text-xs font-semibold">
        Bairro
        <Input {...register("neighborhood")} />
      </label>
      <label className="grid gap-1 text-xs font-semibold">
        Cidade
        <Input {...register("city")} />
      </label>
      <label className="grid gap-1 text-xs font-semibold">
        Estado
        <Input maxLength={2} {...register("state")} />
      </label>
      {Object.keys(errors).length > 0 && (
        <p className="text-xs text-destructive sm:col-span-2">
          Confira os campos obrigatórios.
        </p>
      )}
      <div className="flex justify-end gap-2 sm:col-span-2">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit" disabled={pending}>
          {pending ? "Salvando…" : "Salvar endereço"}
        </Button>
      </div>
    </form>
  )
}
