import { RiArrowRightLine, RiFlashlightLine } from "@remixicon/react";
import Image from "next/image";
import Link from "next/link";

export function Hero() {
    return (
        <section className="relative isolate overflow-hidden border-b border-border/70">
            <Image
                src="https://nexus-3d.s3.us-east-1.amazonaws.com/PROD/banners/nexus-hero-v2.png"
                alt="Peças Geeknizado em um setup de RPG"
                fill
                priority
                sizes="100vw"
                className="-z-20 object-cover object-center opacity-70"
            />
            <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,var(--background)_5%,color-mix(in_oklch,var(--background)_88%,transparent)_42%,color-mix(in_oklch,var(--background)_25%,transparent)_100%)]" />
            <div className="absolute inset-0 -z-10 bg-[linear-gradient(0deg,var(--background),transparent_45%,color-mix(in_oklch,var(--background)_50%,transparent))]" />
            <div className="mx-auto grid min-h-155 max-w-7xl items-center px-6 py-20 lg:grid-cols-[.92fr_1.08fr]">
                <div className="max-w-xl">
                    <div className="inline-flex items-center gap-2 rounded-full border border-primary/35 bg-primary/10 px-3 py-1.5 text-[10px] font-bold tracking-[.2em] text-primary uppercase">
                        <RiFlashlightLine className="size-3" /> Objetos para mundos
                        reais
                    </div>
                    <h1 className="mt-7 text-5xl leading-[.98] sm:text-7xl">
                        Sua mesa.
                        <br />
                        <span className="text-primary [text-shadow:0_0_35px_color-mix(in_oklch,var(--primary)_35%,transparent)]">
                            Seu universo.
                        </span>
                    </h1>
                    <p className="mt-7 max-w-md text-base leading-7 text-muted-foreground">
                        Peças impressas em 3D para quem joga, cria e transforma cada
                        detalhe em parte da aventura.
                    </p>
                    <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                        <Link
                            href="/produtos"
                            className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-bold text-primary-foreground shadow-[0_12px_35px_-12px_var(--primary)] transition-transform hover:-translate-y-0.5"
                        >
                            Explorar produtos <RiArrowRightLine />
                        </Link>
                        <Link
                            href="/criar-conta"
                            className="inline-flex items-center justify-center gap-2 rounded-lg border border-border bg-background/50 px-5 py-3 text-sm font-bold backdrop-blur transition-colors hover:border-primary/50 hover:text-primary"
                        >
                            Criar minha conta
                        </Link>
                    </div>
                    <div className="mt-12 grid max-w-sm grid-cols-3 gap-4 border-t border-border/70 pt-5 text-xs text-muted-foreground">
                        <span>
                            <strong className="block font-display text-xl text-foreground">
                                +2k
                            </strong>
                            peças enviadas
                        </span>
                        <span>
                            <strong className="block font-display text-xl text-foreground">
                                4.9/5
                            </strong>
                            avaliação média
                        </span>
                        <span>
                            <strong className="block font-display text-xl text-foreground">
                                BR
                            </strong>
                            feito aqui
                        </span>
                    </div>
                </div>
                <div className="hidden lg:block" />
            </div>
        </section>
    )
}