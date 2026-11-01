import { Button } from "@/components/ui/button"

export function AdminPageHeader({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow: string
  title: string
  description?: string
  action?: React.ReactNode
}) {
  return (
    <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
      <div>
        <p className="text-[10px] font-bold tracking-[.22em] text-primary uppercase">
          {eyebrow}
        </p>
        <h1 className="mt-2 text-4xl">{title}</h1>
        {description && (
          <p className="mt-3 max-w-xl text-sm leading-6 text-muted-foreground">
            {description}
          </p>
        )}
      </div>
      {action}
    </div>
  )
}

export function AdminLoadingState({
  label = "Carregando…",
}: {
  label?: string
}) {
  return (
    <div
      className="grid min-h-48 place-items-center py-12 text-sm text-muted-foreground"
      aria-busy="true"
    >
      {label}
    </div>
  )
}

export function AdminErrorState({
  label = "Não foi possível carregar os dados.",
  onRetry,
}: {
  label?: string
  onRetry?: () => void
}) {
  return (
    <div className="grid gap-3 py-12 text-center">
      <p role="alert" className="text-sm text-destructive">
        {label}
      </p>
      {onRetry && (
        <Button
          type="button"
          variant="outline"
          className="mx-auto"
          onClick={onRetry}
        >
          Tentar novamente
        </Button>
      )}
    </div>
  )
}

export function AdminEmptyState({
  label = "Nenhum registro encontrado.",
}: {
  label?: string
}) {
  return (
    <div className="rounded-2xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
      {label}
    </div>
  )
}

export function AdminTableState({
  status,
  errorLabel,
  emptyLabel,
  onRetry,
  children,
}: {
  status: "loading" | "ready" | "error"
  errorLabel?: string
  emptyLabel?: string
  onRetry?: () => void
  children: React.ReactNode
}) {
  if (status === "loading") return <AdminLoadingState />
  if (status === "error")
    return <AdminErrorState label={errorLabel} onRetry={onRetry} />
  return <>{children || <AdminEmptyState label={emptyLabel} />}</>
}

export function AdminPagination({
  page,
  totalPages,
  onPageChange,
}: {
  page: number
  totalPages: number
  onPageChange: (page: number) => void
}) {
  return (
    <div className="mt-4 flex items-center justify-between gap-4">
      <Button
        type="button"
        variant="outline"
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
      >
        Anterior
      </Button>
      <span className="text-sm text-muted-foreground">
        Página {page} de {totalPages}
      </span>
      <Button
        type="button"
        variant="outline"
        disabled={page >= totalPages}
        onClick={() => onPageChange(page + 1)}
      >
        Próxima
      </Button>
    </div>
  )
}
