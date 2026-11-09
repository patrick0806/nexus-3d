"use client"

import { Controller, useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  adminProductEditSchema,
  type AdminProductEditInput,
  type AdminProductEditValues,
} from "@/lib/admin-product-edit-schema"
import type { AdminCategory, AdminProduct, AdminTheme } from "@/types/admin"

export function AdminProductGeneralForm({
  product,
  categories,
  themes,
  pending,
  onSave,
}: {
  product: AdminProduct
  categories: AdminCategory[]
  themes: AdminTheme[]
  pending?: boolean
  onSave: (values: AdminProductEditValues) => Promise<void>
}) {
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<AdminProductEditInput, unknown, AdminProductEditValues>({
    resolver: zodResolver(adminProductEditSchema),
    defaultValues: {
      name: product.name,
      description: product.description ?? "",
      height: String(product.height ?? ""),
      width: String(product.width ?? ""),
      length: String(product.length ?? ""),
      categoryId: product.categoryId,
      themeId: product.themeId ?? product.theme?.id ?? "",
      status:
        product.status === "ARCHIVED" || !product.isActive
          ? "ARCHIVED"
          : "ACTIVE",
    },
  })
  const error = (name: keyof AdminProductEditInput) => errors[name]?.message
  return (
    <form
      onSubmit={handleSubmit(onSave)}
      noValidate
      className="grid gap-4 rounded-2xl border border-border bg-card p-6 sm:grid-cols-2"
    >
      <h2 className="text-xl sm:col-span-2">Dados do produto</h2>
      <Field label="Nome" error={error("name")} className="sm:col-span-2">
        <Input {...register("name")} className="h-11 bg-background" />
      </Field>
      <Field label="Status" error={error("status")}>
        <Controller
          name="status"
          control={control}
          render={({ field }) => (
            <Select value={field.value} onValueChange={field.onChange}>
              <SelectTrigger className="h-11 bg-background">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ACTIVE">Ativo</SelectItem>
                <SelectItem value="ARCHIVED">Inativo</SelectItem>
              </SelectContent>
            </Select>
          )}
        />
      </Field>
      <Field
        label="Categoria"
        error={error("categoryId")}
        className="sm:col-span-2"
      >
        <Controller
          name="categoryId"
          control={control}
          render={({ field }) => (
            <Select
              value={field.value}
              onValueChange={field.onChange}
              items={categories.map((category) => ({
                value: category.id,
                label: category.name,
              }))}
            >
              <SelectTrigger className="h-11 bg-background">
                <SelectValue placeholder="Selecione uma categoria" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((category) => (
                  <SelectItem key={category.id} value={category.id}>
                    {category.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />
      </Field>
      <Field label="Tema" error={error("themeId")} className="sm:col-span-2">
        <Controller
          name="themeId"
          control={control}
          render={({ field }) => (
            <Select
              value={field.value ?? ""}
              onValueChange={field.onChange}
              items={themes.map((theme) => ({
                value: theme.id,
                label: theme.name,
              }))}
            >
              <SelectTrigger className="h-11 bg-background">
                <SelectValue placeholder="Selecione um tema (opcional)" />
              </SelectTrigger>
              <SelectContent>
                {themes.map((theme) => (
                  <SelectItem key={theme.id} value={theme.id}>
                    {theme.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />
      </Field>
      <Field
        label="Descrição"
        error={error("description")}
        className="sm:col-span-2"
      >
        <Textarea
          {...register("description")}
          rows={6}
          className="bg-background"
        />
      </Field>
      <Field label="Altura" error={error("height")}>
        <Input {...register("height")} className="h-11 bg-background" />
      </Field>
      <Field label="Largura" error={error("width")}>
        <Input {...register("width")} className="h-11 bg-background" />
      </Field>
      <Field label="Comprimento" error={error("length")}>
        <Input {...register("length")} className="h-11 bg-background" />
      </Field>
      <Button
        type="submit"
        size="lg"
        disabled={pending || !isDirty}
        className="h-11 sm:col-span-2"
      >
        {pending ? "Salvando…" : "Salvar dados"}
      </Button>
    </form>
  )
}

function Field({
  label,
  error,
  className = "",
  children,
}: {
  label: string
  error?: string
  className?: string
  children: React.ReactNode
}) {
  return (
    <label
      className={`grid gap-2 text-xs font-bold tracking-wider text-muted-foreground uppercase ${className}`}
    >
      {label}
      {children}
      {error && (
        <span className="text-xs font-normal text-destructive normal-case">
          {error}
        </span>
      )}
    </label>
  )
}
