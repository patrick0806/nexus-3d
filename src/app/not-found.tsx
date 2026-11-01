import Link from "next/link"

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-[65vh] max-w-xl flex-col items-center justify-center px-6 text-center">
      <p className="font-display text-7xl text-primary">404</p>
      <h1 className="mt-4 text-4xl">Esse universo não existe.</h1>
      <p className="mt-4 text-sm leading-6 text-muted-foreground">
        O produto pode ter sido desativado ou a rota não está mais disponível.
      </p>
      <Link
        href="/"
        className="mt-7 rounded-lg border border-primary/40 px-5 py-3 text-sm font-bold text-primary transition-colors hover:bg-primary/10"
      >
        Voltar para a Geeknizado
      </Link>
    </main>
  )
}
