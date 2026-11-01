"use client"

import { RiLoginBoxLine, RiShoppingBag3Line } from "@remixicon/react"
import Link from "next/link"
import { useCart } from "@/hooks/use-cart"
import { apiRequest } from "@/lib/api"
import { sessionQueryKey, useSession } from "@/hooks/use-session"
import { useQueryClient } from "@tanstack/react-query"

export function Header() {
    const { count } = useCart()
    const queryClient = useQueryClient()
    const { data: user, isLoading } = useSession()
    async function signOut() {
        await apiRequest({ method: "POST", url: "/v1/auth/sign-out" }).catch(
            () => undefined
        )
        queryClient.setQueryData(sessionQueryKey, null)
    }
    return (
        <header className="sticky top-0 z-20 w-full overflow-x-clip border-b border-border/70 bg-background/85 backdrop-blur-xl">
            <div className="mx-auto flex h-16 max-w-7xl min-w-0 items-center justify-between gap-2 px-4 sm:gap-6 sm:px-6">
                <Link
                    href="/"
                    className="shrink-0 font-display text-lg tracking-[.16em]"
                >
                    GEEKNIZADO
                </Link>
                <nav className="flex min-w-0 items-center gap-2 text-[10px] font-bold tracking-[.06em] text-muted-foreground uppercase sm:gap-6 sm:text-[11px] sm:tracking-[.12em]">
                    <Link
                        href="/produtos"
                        className="transition-colors hover:text-primary"
                    >
                        Produtos
                    </Link>
                    <Link
                        href="/#sobre"
                        className="hidden whitespace-nowrap transition-colors hover:text-primary sm:inline"
                    >
                        Sobre a Geeknizado
                    </Link>
                </nav>
                <div className="flex shrink-0 items-center gap-1 sm:gap-2">
                    {isLoading ? (
                        <span className="h-8 w-20 animate-pulse rounded-lg bg-secondary" />
                    ) : user ? (
                        <>
                            <Link
                                href="/conta"
                                className="flex items-center gap-2 rounded-lg px-2 py-2 text-xs font-bold text-muted-foreground transition-colors hover:bg-secondary hover:text-primary sm:px-3"
                            >
                                <span className="max-w-28 truncate">
                                    {user.name || "Minha conta"}
                                </span>
                            </Link>
                            <button
                                type="button"
                                onClick={signOut}
                                className="hidden rounded-lg px-2 py-2 text-xs font-bold text-muted-foreground hover:text-primary sm:inline-flex"
                            >
                                Sair
                            </button>
                        </>
                    ) : (
                        <>
                            <Link
                                href="/login"
                                className="flex items-center gap-2 rounded-lg px-2 py-2 text-xs font-bold text-muted-foreground transition-colors hover:bg-secondary hover:text-primary sm:px-3"
                            >
                                <RiLoginBoxLine className="size-5" />
                                <span className="hidden sm:inline">Entrar</span>
                            </Link>
                            <Link
                                href="/criar-conta"
                                className="hidden rounded-lg bg-primary px-3 py-2 text-xs font-bold text-primary-foreground transition-opacity hover:opacity-90 sm:inline-flex"
                            >
                                Criar conta
                            </Link>
                        </>
                    )}
                    <Link
                        href="/carrinho"
                        aria-label={`Carrinho com ${count} itens`}
                        className="relative rounded-lg p-2 text-muted-foreground transition-colors hover:bg-secondary hover:text-primary"
                    >
                        <RiShoppingBag3Line className="size-5" />
                        <span className="sr-only">Carrinho</span>
                        {count > 0 && (
                            <span className="absolute -top-0.5 -right-0.5 grid min-w-4 place-items-center rounded-full bg-accent px-1 text-[10px] leading-4 font-bold text-accent-foreground">
                                {count > 99 ? "99+" : count}
                            </span>
                        )}
                    </Link>
                </div>
            </div>
        </header>
    )
}
