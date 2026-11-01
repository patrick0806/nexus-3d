"use client"

import { RiSearchLine } from "@remixicon/react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useRouter } from "next/navigation"
import { Controller, useForm } from "react-hook-form"
import { useTransition } from "react"
import { z } from "zod"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

const productFiltersSchema = z.object({
  q: z.string(),
  categoryId: z.string(),
  themeId: z.string(),
})

type ProductFiltersFormValues = z.infer<typeof productFiltersSchema>

type ProductCategory = {
  id: string
  name: string
  isActive: boolean
}

type ProductTheme = ProductCategory

type ProductFiltersFormProps = {
  initialQuery?: string
  initialCategoryId?: string
  initialThemeId?: string
  categories: ProductCategory[]
  themes: ProductTheme[]
}

export function ProductFiltersForm({
  initialQuery = "",
  initialCategoryId = "",
  initialThemeId = "",
  categories,
  themes,
}: ProductFiltersFormProps) {
  const router = useRouter()
  const [isPending, startNavigation] = useTransition()
  const {
    control,
    register,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<ProductFiltersFormValues>({
    resolver: zodResolver(productFiltersSchema),
    defaultValues: {
      q: initialQuery,
      categoryId: initialCategoryId,
      themeId: initialThemeId,
    },
  })

  function onSubmit({ q, categoryId, themeId }: ProductFiltersFormValues) {
    const params = new URLSearchParams()
    const normalizedQuery = q.trim()

    if (normalizedQuery) params.set("q", normalizedQuery)
    if (categoryId) params.set("categoryId", categoryId)
    if (themeId) params.set("themeId", themeId)

    startNavigation(() => {
      router.push(
        params.toString() ? `/produtos?${params.toString()}` : "/produtos"
      )
    })
  }

  const isLoading = isSubmitting || isPending
  const activeCategories = categories.filter((category) => category.isActive)

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="flex w-full max-w-sm flex-wrap items-center gap-2"
      aria-busy={isLoading}
    >
      <div className="relative min-w-0 flex-1">
        <RiSearchLine
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
        />
        <Input
          {...register("q")}
          type="search"
          placeholder="Buscar produto"
          aria-label="Buscar produto"
          disabled={isLoading}
          className="h-11 bg-card pl-9"
        />
      </div>

      <Controller
        name="categoryId"
        control={control}
        render={({ field }) => (
          <Select
            value={field.value}
            onValueChange={(value) => field.onChange(value ?? "")}
            disabled={isLoading}
          >
            <SelectTrigger
              id="product-category"
              aria-label="Filtrar por categoria"
              className="h-11 min-w-44 bg-card"
            >
              <SelectValue placeholder="Todas as categorias" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">Todas as categorias</SelectItem>
              {activeCategories.map((category) => (
                <SelectItem key={category.id} value={category.id}>
                  {category.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      />

      <Controller
        name="themeId"
        control={control}
        render={({ field }) => (
          <Select
            value={field.value}
            onValueChange={(value) => field.onChange(value ?? "")}
            disabled={isLoading}
          >
            <SelectTrigger
              id="product-theme"
              aria-label="Filtrar por tema"
              className="h-11 min-w-44 bg-card"
            >
              <SelectValue placeholder="Todos os temas" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">Todos os temas</SelectItem>
              {themes
                .filter((theme) => theme.isActive)
                .map((theme) => (
                  <SelectItem key={theme.id} value={theme.id}>
                    {theme.name}
                  </SelectItem>
                ))}
            </SelectContent>
          </Select>
        )}
      />

      <Button type="submit" size="lg" disabled={isLoading} className="h-11">
        {isLoading ? "Filtrando…" : "Filtrar"}
      </Button>
    </form>
  )
}
