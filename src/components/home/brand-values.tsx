import { RiBox3Line, RiShieldCheckLine, RiSparkling2Line } from "@remixicon/react";

export function BrandValues() {
    return (
        <section
            id="sobre"
            className="border-y border-border/70 bg-secondary/25"
        >
            <div className="mx-auto grid max-w-7xl gap-8 px-6 py-16 sm:grid-cols-3">
                <div className="flex gap-4">
                    <RiSparkling2Line className="size-7 shrink-0 text-primary" />
                    <div>
                        <h3 className="text-lg">Design com personalidade</h3>
                        <p className="mt-2 text-sm leading-6 text-muted-foreground">
                            Não é decoração genérica. São peças para expressar o que você
                            curte.
                        </p>
                    </div>
                </div>
                <div className="flex gap-4">
                    <RiShieldCheckLine className="size-7 shrink-0 text-primary" />
                    <div>
                        <h3 className="text-lg">Feito para durar</h3>
                        <p className="mt-2 text-sm leading-6 text-muted-foreground">
                            Materiais selecionados e acabamento cuidadoso em cada detalhe.
                        </p>
                    </div>
                </div>
                <div className="flex gap-4">
                    <RiBox3Line className="size-7 shrink-0 text-primary" />
                    <div>
                        <h3 className="text-lg">Produção consciente</h3>
                        <p className="mt-2 text-sm leading-6 text-muted-foreground">
                            Produzimos sob demanda para evitar excessos e desperdício.
                        </p>
                    </div>
                </div>
            </div>
        </section>
    )
}