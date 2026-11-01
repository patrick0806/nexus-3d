export function FailLoadProducts({ message }: { message: string }) {
    return (
        <div className="grid min-h-64 place-items-center py-16 text-center">
            <div>
                <p className="text-[10px] font-bold tracking-[.22em] text-destructive uppercase">
                    Falha no catálogo
                </p>
                <h2 className="mt-3 text-3xl">{message}</h2>
                <p className="mt-3 text-sm text-muted-foreground">
                    Tente atualizar a página em alguns instantes.
                </p>
            </div>
        </div>
    )
}