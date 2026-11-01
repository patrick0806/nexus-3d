"use client"

import Link from "next/link"
import { useEffect, useMemo, useState } from "react"

import {
  AdminProductFilters,
  type AdminProductFilters as ProductFilters,
} from "@/components/admin/admin-product-filters"
import { AdminProductTable } from "@/components/admin/admin-product-table"
import {
  AdminEmptyState,
  AdminErrorState,
  AdminLoadingState,
  AdminPageHeader,
  AdminPagination,
} from "@/components/admin/admin-states"
import { listAdminCategories } from "@/services/admin/categories"
import { listAdminProducts } from "@/services/admin/products"
import type { AdminCategory, AdminProduct } from "@/types/admin"

type LoadState = "loading" | "ready" | "error"

function normalizeProduct(product: AdminProduct): AdminProduct {
  return {
    ...product,
    images: product.images ?? [],
    variants: product.variants ?? [],
    price: Number(product.price ?? product.variants?.[0]?.price ?? 0),
    categoryId: product.categoryId ?? product.categories?.[0]?.id ?? "",
    isActive: product.status
      ? product.status !== "ARCHIVED"
      : Boolean(product.isActive),
  }
}

export function AdminProductList() {
  const [products, setProducts] = useState<AdminProduct[]>([])
  const [categories, setCategories] = useState<AdminCategory[]>([])
  const [filters, setFilters] = useState<ProductFilters>({
    query: "",
    categoryId: "all",
    status: "all",
  })
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [status, setStatus] = useState<LoadState>("loading")
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let active = true
    void Promise.all([
      listAdminProducts({
        page,
        name: filters.query.trim() || undefined,
        categoryId:
          filters.categoryId === "all" ? undefined : filters.categoryId,
      }),
      page === 1 && !categories.length
        ? listAdminCategories(1)
        : Promise.resolve(null),
    ])
      .then(([productResponse, categoryResponse]) => {
        if (!active) return
        setProducts(productResponse.content.map(normalizeProduct))
        setTotalPages(Math.max(1, productResponse.totalPages ?? 1))
        if (categoryResponse) setCategories(categoryResponse.content)
        setStatus("ready")
      })
      .catch(() => {
        if (active) setStatus("error")
      })
    return () => {
      active = false
    }
  }, [categories.length, filters.categoryId, filters.query, page, reloadKey])

  const filteredProducts = useMemo(() => {
    const query = filters.query.trim().toLowerCase()
    return products.filter((product) => {
      const matchesQuery =
        !query || `${product.name} ${product.sku}`.toLowerCase().includes(query)
      const matchesStatus =
        filters.status === "all" ||
        (filters.status === "active" && product.isActive) ||
        (filters.status === "inactive" && !product.isActive)
      return matchesQuery && matchesStatus
    })
  }, [filters.query, filters.status, products])

  function applyFilters(nextFilters: ProductFilters) {
    setStatus("loading")
    setPage(1)
    setFilters(nextFilters)
  }

  function changePage(nextPage: number) {
    setStatus("loading")
    setPage(nextPage)
  }

  return (
    <>
      <AdminPageHeader
        eyebrow="Módulo de produtos"
        title="Produtos"
        description="Produtos ativos e inativos do catálogo."
        action={
          <Link
            href="/admin/produtos/novo"
            className="rounded-lg bg-primary px-4 py-3 text-center text-sm font-bold text-primary-foreground"
          >
            Novo produto
          </Link>
        }
      />
      <AdminProductFilters categories={categories} onSubmit={applyFilters} />
      {status === "loading" && (
        <AdminLoadingState label="Carregando produtos…" />
      )}
      {status === "error" && (
        <AdminErrorState
          label="Não foi possível carregar os produtos."
          onRetry={() => {
            setStatus("loading")
            setReloadKey((value) => value + 1)
          }}
        />
      )}
      {status === "ready" && !filteredProducts.length && (
        <div className="mt-6">
          <AdminEmptyState label="Nenhum produto encontrado." />
        </div>
      )}
      {status === "ready" && filteredProducts.length > 0 && (
        <AdminProductTable
          products={filteredProducts}
          categories={categories}
        />
      )}
      {status === "ready" && (
        <AdminPagination
          page={page}
          totalPages={totalPages}
          onPageChange={changePage}
        />
      )}
    </>
  )
}
