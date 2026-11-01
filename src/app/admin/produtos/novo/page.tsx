"use client"

import { useEffect, useState } from "react"

import {
  AdminErrorState,
  AdminLoadingState,
} from "@/components/admin/admin-states"
import { AdminProductForm } from "@/components/admin/admin-product-form"
import { listAdminCategories } from "@/services/admin/categories"
import { listAdminThemes } from "@/services/admin/themes"
import type { AdminCategory, AdminTheme } from "@/types/admin"

export default function NewAdminProductPage() {
  const [categories, setCategories] = useState<AdminCategory[]>([])
  const [themes, setThemes] = useState<AdminTheme[]>([])
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading")
  useEffect(() => {
    void Promise.all([listAdminCategories(1), listAdminThemes(1)])
      .then(([categoryResponse, themeResponse]) => {
        setCategories(categoryResponse.content)
        setThemes(themeResponse.content)
        setStatus("ready")
      })
      .catch(() => setStatus("error"))
  }, [])
  if (status === "loading")
    return (
      <main className="mx-auto max-w-3xl px-6 py-10">
        <AdminLoadingState label="Carregando categorias…" />
      </main>
    )
  if (status === "error")
    return (
      <main className="mx-auto max-w-3xl px-6 py-10">
        <AdminErrorState label="Não foi possível carregar as categorias." />
      </main>
    )
  return (
    <main className="px-6 py-10">
      <AdminProductForm categories={categories} themes={themes} />
    </main>
  )
}
