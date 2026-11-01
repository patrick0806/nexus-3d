"use client"

export default function GlobalError({
    reset,
}: {
    error: Error & { digest?: string }
    reset: () => void
}) {
    return (
        <main className="mx-auto flex min-h-screen max-w-xl flex-col items-center justify-center px-6 text-center">
            <p className="text-xs font-bold tracking-[0.22em] text-primary uppercase">
                Falha de conexão
            </p>
            <h1 className="mt-3 text-4xl">Algo saiu da órbita.</h1>
            <p className="mt-4 text-sm leading-6 text-muted-foreground">
                Não conseguimos carregar esta página agora. Tente novamente em
                instantes.
            </p>
            <button
                type="button"
                onClick={reset}
                className="mt-7 rounded-lg bg-primary px-5 py-3 text-sm font-bold text-primary-foreground transition-opacity hover:opacity-90"
            >
                Tentar novamente
            </button>
        </main>
    )
}
