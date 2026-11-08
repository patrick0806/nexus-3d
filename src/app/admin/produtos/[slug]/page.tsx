"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"

import { AdminConfirmDialog } from "@/components/admin/admin-confirm-dialog"
import {
  AdminErrorState,
  AdminLoadingState,
  AdminPageHeader,
} from "@/components/admin/admin-states"
import { AdminProductGeneralForm } from "@/components/admin/admin-product-general-form"
import { AdminVariantEditor } from "@/components/admin/admin-variant-editor"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { listAdminCategories } from "@/services/admin/categories"
import { listAdminThemes } from "@/services/admin/themes"
import {
  deleteAdminProduct,
  updateAdminProduct,
} from "@/services/admin/products"
import { getProductBySlug } from "@/services/product-service"
import {
  createAdminVariant,
  deleteAdminVariant,
  updateAdminVariant,
} from "@/services/admin/product-variants"
import type { AdminCategory, AdminProduct, AdminTheme } from "@/types/admin"
import type { AdminProductEditValues } from "@/lib/admin-product-edit-schema"

export default function AdminProductEditPage() {
  const { slug } = useParams<{ slug: string }>()
  const router = useRouter()
  const [product, setProduct] = useState<AdminProduct | null>(null)
  const [categories, setCategories] = useState<AdminCategory[]>([])
  const [themes, setThemes] = useState<AdminTheme[]>([])
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading")
  const [saving, setSaving] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deletePending, setDeletePending] = useState(false)

  useEffect(() => {
    let active = true
    void Promise.all([
      getProductBySlug(slug),
      listAdminCategories(1),
      listAdminThemes(1),
    ])
      .then(([loadedProduct, categoryResponse, themeResponse]) => {
        if (!active) return
        const productImages = loadedProduct.images ?? []
        setProduct({
          ...loadedProduct,
          images: productImages,
          variants: (loadedProduct.variants ?? []).map((variant) => ({
            ...variant,
            images:
              (variant.images?.length ?? 0) > 0
                ? variant.images
                : productImages.filter(
                    (image) => image.variantId === variant.id
                  ),
          })),
          price: Number(loadedProduct.price ?? 0),
          isActive: loadedProduct.status
            ? loadedProduct.status !== "ARCHIVED"
            : Boolean(loadedProduct.isActive),
        })
        setCategories(categoryResponse.content)
        setThemes(themeResponse.content)
        setStatus("ready")
      })
      .catch(() => {
        if (active) setStatus("error")
      })
    return () => {
      active = false
    }
  }, [slug])

  async function saveGeneral(values: AdminProductEditValues) {
    if (!product) return
    setSaving(true)
    try {
      const updated = await updateAdminProduct(product.id, {
        name: values.name.trim(),
        description: values.description.trim(),
        height: values.height,
        width: values.width,
        length: values.length,
        categoryId: values.categoryId,
        themeId: values.themeId || null,
        status: values.status,
      })
      setProduct((current) =>
        current
          ? {
              ...current,
              ...updated,
              name: values.name,
              description: values.description,
              height: values.height,
              width: values.width,
              length: values.length,
              categoryId: values.categoryId,
              themeId: values.themeId || null,
              status: values.status,
              isActive: values.status === "ACTIVE",
            }
          : current
      )
    } finally {
      setSaving(false)
    }
  }

  async function removeProduct() {
    if (!product) return
    setDeletePending(true)
    try {
      await deleteAdminProduct(product.id)
      router.push("/admin/produtos")
    } finally {
      setDeletePending(false)
    }
  }

  if (status === "loading")
    return (
      <main className="mx-auto max-w-5xl px-6 py-10">
        <AdminLoadingState label="Carregando produto…" />
      </main>
    )
  if (status === "error" || !product)
    return (
      <main className="mx-auto max-w-5xl px-6 py-10">
        <AdminErrorState
          label="Não foi possível carregar o produto."
          onRetry={() => router.refresh()}
        />
      </main>
    )
  return (
    <main className="mx-auto max-w-5xl px-6 py-10">
      <Link
        href="/admin/produtos"
        className="text-xs font-bold tracking-widest text-muted-foreground uppercase hover:text-primary"
      >
        ← Produtos
      </Link>
      <div className="mt-6">
        <AdminPageHeader
          eyebrow="Edição de produto"
          title={product.name}
          description="Atualize os dados, variantes e imagens do produto."
          action={
            <Button
              type="button"
              variant="destructive"
              onClick={() => setDeleteOpen(true)}
            >
              Excluir produto
            </Button>
          }
        />
      </div>
      <div className="mt-8 grid gap-6">
        <Tabs defaultValue="general">
          <TabsList variant="line" className="w-full justify-start">
            <TabsTrigger value="general">Informações gerais</TabsTrigger>
            <TabsTrigger value="variants">
              Variações ({product.variants.length})
            </TabsTrigger>
          </TabsList>
          <TabsContent value="general" className="pt-6">
            <AdminProductGeneralForm
              product={product}
              categories={categories}
              themes={themes}
              pending={saving}
              onSave={saveGeneral}
            />
          </TabsContent>
          <TabsContent value="variants" className="pt-6">
            <AdminVariantEditor
              productId={product.id}
              productName={product.name}
              variants={product.variants}
              onChange={(variants) =>
                setProduct((current) =>
                  current ? { ...current, variants } : current
                )
              }
              onCreate={(data) => createAdminVariant(product.id, data)}
              onUpdate={(variantId, data) =>
                updateAdminVariant(product.id, variantId, data)
              }
              onDelete={(variantId) =>
                deleteAdminVariant(product.id, variantId)
              }
            />
          </TabsContent>
        </Tabs>
      </div>
      <AdminConfirmDialog
        open={deleteOpen}
        title="Excluir produto?"
        description="O produto e suas referências serão removidos. Essa ação não pode ser desfeita."
        confirmLabel="Excluir"
        pending={deletePending}
        onOpenChange={setDeleteOpen}
        onConfirm={() => void removeProduct()}
      />
    </main>
  )
}
