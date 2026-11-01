"use client"

import { useRef, useState } from "react"
import { RiCloseLine, RiImageAddLine } from "@remixicon/react"

import { Button } from "@/components/ui/button"

export function AdminImagePicker({
  label,
  currentUrl,
  onChange,
  onRemove,
}: {
  label: string
  currentUrl?: string | null
  onChange: (file: File | null) => void
  onRemove: () => void
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [selectedPreview, setSelectedPreview] = useState<string | null>(null)
  const [removed, setRemoved] = useState(false)
  const preview = removed ? null : (selectedPreview ?? currentUrl ?? null)
  const hasImage = Boolean(preview)

  function selectFile(file: File | null) {
    if (!file) return
    const url = URL.createObjectURL(file)
    if (selectedPreview?.startsWith("blob:"))
      URL.revokeObjectURL(selectedPreview)
    setSelectedPreview(url)
    setRemoved(false)
    onChange(file)
  }

  function remove() {
    if (selectedPreview?.startsWith("blob:"))
      URL.revokeObjectURL(selectedPreview)
    setSelectedPreview(null)
    setRemoved(true)
    if (inputRef.current) inputRef.current.value = ""
    onChange(null)
    onRemove()
  }

  return (
    <div className="grid gap-2">
      <span className="text-sm font-semibold">{label}</span>
      <div className="flex items-center gap-3">
        <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-lg border bg-muted">
          {preview ? (
            <img
              src={preview}
              alt="Prévia"
              className="h-full w-full object-cover"
            />
          ) : (
            <RiImageAddLine className="size-8 text-muted-foreground" />
          )}
        </div>
        <div className="grid gap-2">
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="sr-only"
            onChange={(event) => selectFile(event.target.files?.[0] ?? null)}
          />
          <Button
            type="button"
            variant="outline"
            onClick={() => inputRef.current?.click()}
          >
            {hasImage ? "Trocar imagem" : "Adicionar imagem"}
          </Button>
          {hasImage && (
            <Button
              type="button"
              variant="ghost"
              className="justify-start px-0 text-destructive"
              onClick={remove}
            >
              <RiCloseLine />
              Remover imagem
            </Button>
          )}
          <span className="text-xs text-muted-foreground">
            JPG, PNG ou WebP
          </span>
        </div>
      </div>
    </div>
  )
}
