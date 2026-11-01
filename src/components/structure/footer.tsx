import Link from "next/link"

export function Footer() {
    return (
        <footer className="border-t border-border/70 bg-card/40">
            <div className="mx-auto grid max-w-7xl gap-10 px-6 py-12 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr]">
                <div>
                    <Link href="/" className="font-display text-lg tracking-[.16em]">
                        GEEKNIZADO
                    </Link>
                    <p className="mt-4 max-w-xs text-sm leading-6 text-muted-foreground">
                        Peças impressas em 3D para transformar mesas, setups e mundos
                        imaginados.
                    </p>
                </div>
                <div>
                    <p className="text-xs font-bold tracking-[.18em] text-primary uppercase">
                        Explorar
                    </p>
                    <div className="mt-4 grid gap-3 text-sm text-muted-foreground">
                        <Link href="/produtos" className="hover:text-primary">
                            Todos os produtos
                        </Link>
                        <Link href="/sobre" className="hover:text-primary">
                            Sobre a Geeknizado
                        </Link>
                        <Link href="/contato" className="hover:text-primary">
                            Contato
                        </Link>
                        <Link href="/suporte" className="hover:text-primary">
                            Suporte ao cliente
                        </Link>
                        <Link href="/trocas-e-devolucoes" className="hover:text-primary">
                            Trocas e devoluções
                        </Link>
                    </div>
                </div>
                <div>
                    <p className="text-xs font-bold tracking-[.18em] text-primary uppercase">
                        Sua conta
                    </p>
                    <div className="mt-4 grid gap-3 text-sm text-muted-foreground">
                        <Link href="/entrar" className="hover:text-primary">
                            Entrar
                        </Link>
                        <Link href="/criar-conta" className="hover:text-primary">
                            Criar conta
                        </Link>
                        <Link href="/carrinho" className="hover:text-primary">
                            Carrinho
                        </Link>
                        <Link href="/privacidade" className="hover:text-primary">
                            Privacidade e LGPD
                        </Link>
                        <Link href="/termos" className="hover:text-primary">
                            Termos de uso
                        </Link>
                        <Link href="/cookies" className="hover:text-primary">
                            Cookies
                        </Link>
                    </div>
                </div>
            </div>
            <div className="mx-auto flex max-w-7xl flex-col gap-2 border-t border-border/50 px-6 py-5 text-xs text-muted-foreground sm:flex-row sm:justify-between">
                <span>© 2026 Geeknizado</span>
                <span>Feito para quem cria.</span>
            </div>
        </footer>
    )
}
