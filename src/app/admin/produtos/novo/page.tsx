"use client"

import { useEffect, useState } from "react"

import {
  AdminErrorState,
  AdminLoadingState,
} from "@/components/admin/admin-states"
import { AdminProductForm } from "@/components/admin/admin-product-form"
import { listAdminCategories } from "@/services/admin/categories"
import type { AdminCategory } from "@/types/admin"

export default function NewAdminProductPage() {
  const [categories, setCategories] = useState<AdminCategory[]>([])
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading")
  useEffect(() => {
    void listAdminCategories(1)
      .then((response) => {
        setCategories(response.content)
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
      <AdminProductForm categories={categories} />
    </main>
  )
}
