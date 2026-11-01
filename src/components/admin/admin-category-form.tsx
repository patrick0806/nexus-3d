"use client"

import { useEffect } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

const schema = z.object({
  name: z.string().trim().min(1, "Informe o nome.").max(80),
})
type Values = z.infer<typeof schema>

export function AdminCategoryForm({
  initialName = "",
  pending,
  onSubmit,
  onCancel,
}: {
  initialName?: string
  pending?: boolean
  onSubmit: (values: Values) => Promise<void>
  onCancel: () => void
}) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { name: initialName },
  })
  useEffect(() => reset({ name: initialName }), [initialName, reset])
  return (
    <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4">
      <label className="grid gap-2 text-sm font-semibold">
        Nome da categoria
        <Input {...register("name")} autoFocus className="h-11" />
        {errors.name && (
          <span className="text-xs text-destructive">
            {errors.name.message}
          </span>
        )}
      </label>
      <div className="flex justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={pending}
        >
          Cancelar
        </Button>
        <Button type="submit" disabled={pending}>
          {pending ? "Salvando…" : "Salvar categoria"}
        </Button>
      </div>
    </form>
  )
}
