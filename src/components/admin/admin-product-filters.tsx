"use client"

import { Controller, useForm } from "react-hook-form"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import type { AdminCategory } from "@/types/admin"

export type AdminProductFilters = {
  query: string
  categoryId: string
  status: "all" | "active" | "inactive"
}

export function AdminProductFilters({
  categories,
  onSubmit,
}: {
  categories: AdminCategory[]
  onSubmit: (filters: AdminProductFilters) => void
}) {
  const { control, register, handleSubmit, reset } =
    useForm<AdminProductFilters>({
      defaultValues: { query: "", categoryId: "all", status: "all" },
    })

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="mt-8 grid gap-3 md:grid-cols-[minmax(0,1fr)_220px_180px_auto]"
    >
      <Input
        {...register("query")}
        placeholder="Buscar por nome ou SKU"
        aria-label="Buscar produtos por nome ou SKU"
        className="h-11 bg-card"
      />
      <Controller
        name="categoryId"
        control={control}
        render={({ field }) => (
          <Select
            value={field.value}
            onValueChange={field.onChange}
            items={[
              { value: "all", label: "Todas as categorias" },
              ...categories.map((category) => ({
                value: category.id,
                label: category.name,
              })),
            ]}
          >
            <SelectTrigger className="h-11 bg-card">
              <SelectValue placeholder="Todas as categorias" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas as categorias</SelectItem>
              {categories.map((category) => (
                <SelectItem key={category.id} value={category.id}>
                  {category.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      />
      <Controller
        name="status"
        control={control}
        render={({ field }) => (
          <Select value={field.value} onValueChange={field.onChange}>
            <SelectTrigger className="h-11 bg-card">
              <SelectValue placeholder="Todos os status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos os status</SelectItem>
              <SelectItem value="active">Ativos</SelectItem>
              <SelectItem value="inactive">Inativos</SelectItem>
            </SelectContent>
          </Select>
        )}
      />
      <div className="flex gap-2">
        <Button type="submit" size="lg" className="h-11 flex-1">
          Buscar
        </Button>
        <Button
          type="button"
          variant="outline"
          size="lg"
          className="h-11"
          onClick={() => {
            reset()
            onSubmit({ query: "", categoryId: "all", status: "all" })
          }}
        >
          Limpar
        </Button>
      </div>
    </form>
  )
}
