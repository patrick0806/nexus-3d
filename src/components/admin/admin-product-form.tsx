"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useEffect, useState, type ReactNode } from "react"
import { useForm, Controller } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { MoneyInput } from "@/components/ui/money-input"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { AdminPageHeader } from "@/components/admin/admin-states"
import {
  createAdminProduct,
  deleteAdminProduct,
  getAdminProduct,
} from "@/services/admin/products"
import { uploadAdminProductImage } from "@/services/admin/product-images"
import {
  adminProductSchema,
  type AdminProductFormInput,
  type AdminProductFormValues,
} from "@/lib/admin-product-schema"
import type { AdminCategory, AdminTheme } from "@/types/admin"

type CreatedProduct = { id: string; variants?: Array<{ id: string }> }

export function AdminProductForm({
  categories,
  themes,
}: {
  categories: AdminCategory[]
  themes: AdminTheme[]
}) {
  const router = useRouter()
  const [serverError, setServerError] = useState("")
  const [progress, setProgress] = useState("")
  const [imagePreviews, setImagePreviews] = useState<string[]>([])
  const {
    register,
    control,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<AdminProductFormInput, unknown, AdminProductFormValues>({
    resolver: zodResolver(adminProductSchema),
    defaultValues: {
      name: "",
      description: "",
      categoryId: "",
      themeId: "",
      price: 0,
      height: "",
      width: "",
      depth: "",
      images: [],
    },
  })

  useEffect(
    () => () => {
      imagePreviews.forEach((preview) => URL.revokeObjectURL(preview))
    },
    [imagePreviews]
  )

  function handleImagesChange(files: File[]) {
    setImagePreviews(files.map((file) => URL.createObjectURL(file)))
    setValue("images", files, {
      shouldDirty: true,
      shouldValidate: true,
    })
  }

  async function submit(values: AdminProductFormValues) {
    setServerError("")
    setProgress("Criando produto…")
    let productId: string | null = null
    try {
      const created = (await createAdminProduct({
        name: values.name.trim(),
        description: values.description.trim(),
        status: "ACTIVE",
        price: values.price,
        stock: 0,
        discount: 0,
        attributes: {
          height: values.height,
          width: values.width,
          depth: values.depth,
        },
        categoryId: values.categoryId,
        themeId: values.themeId || null,
      })) as CreatedProduct
      productId = created.id
      const product = created.variants?.length
        ? created
        : await getAdminProduct(created.id)
      const variantId = product.variants?.[0]?.id
      if (!variantId)
        throw new Error(
          "A variação inicial do produto não foi criada pela API."
        )
      for (const [position, file] of values.images.entries()) {
        setProgress(
          `Enviando imagem ${position + 1} de ${values.images.length}…`
        )
        await uploadAdminProductImage({
          productId: created.id,
          variantId,
          file,
          position,
          altText: values.name.trim(),
        })
      }
      router.push("/admin/produtos")
    } catch (cause) {
      if (productId) await deleteAdminProduct(productId).catch(() => undefined)
      setServerError(
        cause instanceof Error
          ? cause.message
          : "Não foi possível criar o produto."
      )
      setProgress("")
    }
  }

  const fieldError = (name: keyof AdminProductFormValues) =>
    errors[name]?.message
  return (
    <div className="mx-auto max-w-3xl">
      <Link
        href="/admin/produtos"
        className="text-xs font-bold tracking-widest text-muted-foreground uppercase hover:text-primary"
      >
        ← Produtos
      </Link>
      <AdminPageHeader
        eyebrow="Novo cadastro"
        title="Criar produto"
        description="Cadastre os dados principais e adicione as imagens da galeria."
      />
      <form
        onSubmit={handleSubmit(submit)}
        noValidate
        className="mt-8 grid gap-5 rounded-2xl border border-border bg-card p-6 sm:grid-cols-2"
      >
        <Field
          label="Nome"
          error={fieldError("name")}
          className="sm:col-span-2"
        >
          <Input
            {...register("name")}
            aria-invalid={Boolean(errors.name)}
            className="h-11 bg-background"
          />
        </Field>
        <Field label="Preço" error={fieldError("price")}>
          <Controller
            name="price"
            control={control}
            render={({ field }) => (
              <MoneyInput
                name={field.name}
                value={Number(field.value ?? 0)}
                onChange={field.onChange}
                onBlur={field.onBlur}
                aria-invalid={Boolean(errors.price)}
                className="h-11 bg-background"
              />
            )}
          />
        </Field>
        <Field
          label="Categoria"
          error={fieldError("categoryId")}
          className="sm:col-span-2"
        >
          <Controller
            name="categoryId"
            control={control}
            render={({ field }) => (
              <Select
                value={field.value}
                onValueChange={field.onChange}
                items={categories
                  .filter((category) => category.isActive)
                  .map((category) => ({
                    value: category.id,
                    label: category.name,
                  }))}
              >
                <SelectTrigger className="h-11 bg-background">
                  <SelectValue placeholder="Selecione uma categoria" />
                </SelectTrigger>
                <SelectContent>
                  {categories
                    .filter((category) => category.isActive)
                    .map((category) => (
                      <SelectItem key={category.id} value={category.id}>
                        {category.name}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            )}
          />
        </Field>
        <Field
          label="Tema"
          error={fieldError("themeId")}
          className="sm:col-span-2"
        >
          <Controller
            name="themeId"
            control={control}
            render={({ field }) => (
              <Select
                value={field.value ?? ""}
                onValueChange={field.onChange}
                items={themes
                  .filter((theme) => theme.isActive)
                  .map((theme) => ({ value: theme.id, label: theme.name }))}
              >
                <SelectTrigger className="h-11 bg-background">
                  <SelectValue placeholder="Selecione um tema (opcional)" />
                </SelectTrigger>
                <SelectContent>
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
        </Field>
        <Field label="Altura" error={fieldError("height")}>
          <Input {...register("height")} className="h-11 bg-background" />
        </Field>
        <Field label="Largura" error={fieldError("width")}>
          <Input {...register("width")} className="h-11 bg-background" />
        </Field>
        <Field label="Profundidade" error={fieldError("depth")}>
          <Input {...register("depth")} className="h-11 bg-background" />
        </Field>
        <Field
          label="Descrição"
          error={fieldError("description")}
          className="sm:col-span-2"
        >
          <Textarea
            {...register("description")}
            rows={5}
            aria-invalid={Boolean(errors.description)}
            className="bg-background"
          />
        </Field>
        <Field
          label="Imagens do produto"
          error={fieldError("images")}
          className="sm:col-span-2"
        >
          <Input
            type="file"
            accept="image/*"
            multiple
            className="h-auto bg-background py-3 file:mr-3 file:rounded-md file:border-0 file:bg-primary file:px-3 file:py-2 file:text-xs file:font-bold file:text-primary-foreground"
            onChange={(event) =>
              handleImagesChange(Array.from(event.target.files ?? []))
            }
          />
          {imagePreviews.length > 0 && (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {imagePreviews.map((preview, index) => (
                <div key={preview} className="grid gap-1">
                  <img
                    src={preview}
                    alt={`Prévia da imagem ${index + 1}`}
                    className="aspect-square w-full rounded-lg border border-border object-cover"
                  />
                  <span className="truncate text-xs text-muted-foreground">
                    Imagem {index + 1}
                  </span>
                </div>
              ))}
            </div>
          )}
          <span className="text-[11px] font-normal tracking-normal text-muted-foreground normal-case">
            Selecione uma ou mais imagens. A ordem dos arquivos define a
            galeria.
          </span>
        </Field>
        {progress && (
          <p className="text-sm text-primary sm:col-span-2" aria-live="polite">
            {progress}
          </p>
        )}
        {serverError && (
          <p role="alert" className="text-sm text-destructive sm:col-span-2">
            {serverError}
          </p>
        )}
        <Button
          type="submit"
          size="lg"
          disabled={isSubmitting}
          className="h-11 sm:col-span-2"
        >
          {isSubmitting ? "Criando produto…" : "Criar produto"}
        </Button>
      </form>
    </div>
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
  children: ReactNode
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
