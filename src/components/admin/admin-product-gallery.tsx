"use client"

import { useEffect, useState } from "react"
import Image from "next/image"

import { Button } from "@/components/ui/button"
import {
  uploadAdminProductImage,
  deleteAdminProductImage,
  reorderAdminProductImages,
  type UploadedAdminImage,
} from "@/services/admin/product-images"
import type { ProductVariant } from "@/types/product"
import { AdminConfirmDialog } from "@/components/admin/admin-confirm-dialog"

export function AdminProductGallery({
  productId,
  productName,
  variant,
  onChange,
}: {
  productId: string
  productName: string
  variant: ProductVariant
  onChange: (images: NonNullable<ProductVariant["images"]>) => void
}) {
  const [pending, setPending] = useState(false)
  const [error, setError] = useState("")
  const [draggedId, setDraggedId] = useState<string | null>(null)
  const [pendingPreview, setPendingPreview] = useState<{
    url: string
    name: string
  } | null>(null)
  const [imageToDelete, setImageToDelete] = useState<{
    id: string
    url: string
  } | null>(null)
  const images = (variant.images ?? []) as Array<
    UploadedAdminImage & { id: string }
  >

  useEffect(
    () => () => {
      if (pendingPreview) URL.revokeObjectURL(pendingPreview.url)
    },
    [pendingPreview]
  )

  async function upload(file: File) {
    setPending(true)
    setError("")
    try {
      const image = await uploadAdminProductImage({
        productId,
        variantId: variant.id,
        file,
        position: images.length,
        altText: productName,
      })
      onChange([
        ...images,
        image as NonNullable<ProductVariant["images"]>[number],
      ])
    } catch {
      setError("Não foi possível enviar a imagem.")
    } finally {
      setPending(false)
    }
  }

  async function remove() {
    if (!imageToDelete) return
    setPending(true)
    try {
      await deleteAdminProductImage(productId, imageToDelete.id)
      onChange(images.filter((image) => image.id !== imageToDelete.id))
      setImageToDelete(null)
    } catch {
      setError("Não foi possível remover a imagem.")
    } finally {
      setPending(false)
    }
  }

  async function move(index: number, direction: -1 | 1) {
    const nextIndex = index + direction
    if (nextIndex < 0 || nextIndex >= images.length) return
    const next = [...images]
    ;[next[index], next[nextIndex]] = [next[nextIndex], next[index]]
    setPending(true)
    setError("")
    try {
      await reorderAdminProductImages(
        productId,
        next.map((image, position) => ({ id: image.id, position })),
        variant.id
      )
      onChange(next)
    } catch {
      setError("Não foi possível ordenar as imagens.")
    } finally {
      setPending(false)
    }
  }

  function dropOn(targetId: string) {
    if (!draggedId || draggedId === targetId) return
    const fromIndex = images.findIndex((image) => image.id === draggedId)
    const targetIndex = images.findIndex((image) => image.id === targetId)
    if (fromIndex < 0 || targetIndex < 0) return
    const next = [...images]
    const [moved] = next.splice(fromIndex, 1)
    next.splice(targetIndex, 0, moved)
    setDraggedId(null)
    void persistOrder(next)
  }

  async function persistOrder(next: typeof images) {
    setPending(true)
    setError("")
    try {
      await reorderAdminProductImages(
        productId,
        next.map((image, position) => ({ id: image.id, position })),
        variant.id
      )
      onChange(next)
    } catch {
      setError("Não foi possível ordenar as imagens.")
    } finally {
      setPending(false)
    }
  }

  return (
    <section className="grid gap-4 rounded-2xl border border-border bg-card p-6">
      <div>
        <h2 className="text-xl">Imagens da variação</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          A primeira imagem será usada como principal.
        </p>
      </div>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <label className="inline-flex w-fit cursor-pointer rounded-lg border border-border px-4 py-2 text-sm font-bold hover:border-primary">
        <span>{pending ? "Processando…" : "Adicionar imagem"}</span>
        <input
          type="file"
          accept="image/*"
          disabled={pending}
          className="sr-only"
          onChange={(event) => {
            const file = event.target.files?.[0]
            if (file) {
              setPendingPreview({
                url: URL.createObjectURL(file),
                name: file.name,
              })
              void upload(file)
            }
            event.target.value = ""
          }}
        />
      </label>
      {pendingPreview && (
        <div className="grid max-w-48 gap-2">
          <img
            src={pendingPreview.url}
            alt={`Prévia de ${pendingPreview.name}`}
            className="aspect-square w-full rounded-lg border border-dashed border-primary object-cover"
          />
          <span className="truncate text-xs text-muted-foreground">
            Enviando {pendingPreview.name}…
          </span>
        </div>
      )}
      {images.length ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {images.map((image, index) => (
            <div
              key={image.id ?? image.url}
              draggable={Boolean(image.id)}
              onDragStart={() => setDraggedId(image.id)}
              onDragOver={(event) => event.preventDefault()}
              onDrop={() => image.id && dropOn(image.id)}
              onDragEnd={() => setDraggedId(null)}
              className={`grid gap-2 ${draggedId === image.id ? "opacity-40" : ""}`}
            >
              <Image
                src={image.url}
                alt={image.altText ?? productName}
                width={240}
                height={240}
                unoptimized
                className="aspect-square w-full rounded-lg border border-border object-cover"
              />
              <div className="flex justify-between gap-1">
                <Button
                  type="button"
                  size="xs"
                  variant="ghost"
                  disabled={pending || index === 0}
                  onClick={() => void move(index, -1)}
                  aria-label="Mover imagem para esquerda"
                >
                  ←
                </Button>
                <Button
                  type="button"
                  size="xs"
                  variant="ghost"
                  disabled={pending || index === images.length - 1}
                  onClick={() => void move(index, 1)}
                  aria-label="Mover imagem para direita"
                >
                  →
                </Button>
                <Button
                  type="button"
                  size="xs"
                  variant="ghost"
                  className="text-destructive"
                  disabled={pending}
                  onClick={() =>
                    setImageToDelete({ id: image.id, url: image.url })
                  }
                >
                  ×
                </Button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
          Nenhuma imagem cadastrada.
        </p>
      )}
      <AdminConfirmDialog
        open={Boolean(imageToDelete)}
        title="Remover imagem?"
        description="Essa ação não pode ser desfeita."
        confirmLabel="Remover"
        pending={pending}
        onOpenChange={(open) => {
          if (!open) setImageToDelete(null)
        }}
        onConfirm={() => void remove()}
      />
    </section>
  )
}
