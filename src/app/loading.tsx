export default function Loading() {
  return (
    <main className="mx-auto flex min-h-[50vh] max-w-7xl items-center justify-center px-6 py-20">
      <div
        className="flex items-center gap-3 text-sm text-muted-foreground"
        aria-live="polite"
      >
        <span className="size-2 animate-pulse rounded-full bg-primary shadow-[0_0_16px_var(--primary)]" />
        Carregando o próximo universo…
      </div>
    </main>
  )
}
