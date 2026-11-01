export function EmptyProductList() {
    return (
        <div className="grid min-h-64 place-items-center py-16 text-center">
            <div>
                <p className="font-display text-2xl">Nenhuma peça encontrada</p>
                <p className="mt-2 text-sm text-muted-foreground">
                    Tente outro termo ou explore todo o catálogo.
                </p>
            </div>
        </div>
    )
}