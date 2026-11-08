import Link from "next/link"
import Image from "next/image"

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { formatMoney } from "@/lib/pricing"
import type { AdminCategory, AdminProduct } from "@/types/admin"

export function AdminProductTable({
  products,
  categories,
}: {
  products: AdminProduct[]
  categories: AdminCategory[]
}) {
  const categoryName = (id: string) =>
    categories.find((category) => category.id === id)?.name ?? "Sem categoria"
  return (
    <div className="mt-6 overflow-hidden rounded-2xl border border-border bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-16">Imagem</TableHead>
            <TableHead>Produto</TableHead>
            <TableHead>Categoria</TableHead>
            <TableHead>Variações</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Preço</TableHead>
            <TableHead className="text-right">Ações</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {products.map((product) => (
            <TableRow key={product.id}>
              <TableCell>
                <span className="grid size-12 place-items-center overflow-hidden rounded-lg bg-secondary">
                  {product.images[0]?.url ? (
                    <Image
                      src={product.images[0].url}
                      alt=""
                      unoptimized
                      width={48}
                      height={48}
                      className="size-full object-cover"
                    />
                  ) : (
                    <span className="text-primary">◇</span>
                  )}
                </span>
              </TableCell>
              <TableCell>
                <Link
                  href={`/admin/produtos/${product.slug}`}
                  className="font-medium hover:text-primary"
                >
                  {product.name}
                  <small className="mt-1 block text-xs text-muted-foreground">
                    {product.sku}
                  </small>
                </Link>
              </TableCell>
              <TableCell className="text-xs text-muted-foreground">
                {categoryName(product.categoryId)}
              </TableCell>
              <TableCell className="text-xs text-muted-foreground">
                {product.variants.length
                  ? `${product.variants.length} cadastrada(s)`
                  : "Nenhuma"}
              </TableCell>
              <TableCell>
                <span
                  className={
                    product.isActive
                      ? "text-xs text-success"
                      : "text-xs text-muted-foreground"
                  }
                >
                  {product.isActive ? "Ativo" : "Inativo"}
                </span>
              </TableCell>
              <TableCell className="text-right">
                {formatMoney(product.price)}
              </TableCell>
              <TableCell className="text-right">
                <Link
                  href={`/admin/produtos/${product.slug}`}
                  className="text-sm font-semibold text-primary hover:underline"
                >
                  Editar
                </Link>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
