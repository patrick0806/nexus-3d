import { Footer } from "react-day-picker"
import { Header } from "./header"

export function InstitutionalPage({
    eyebrow,
    title,
    children,
}: {
    eyebrow: string
    title: string
    children: React.ReactNode
}) {
    return (
        <div className="min-h-screen bg-background">
            <Header />
            <main className="mx-auto max-w-3xl px-6 py-16">
                <p className="text-[10px] font-bold tracking-[.22em] text-primary uppercase">
                    {eyebrow}
                </p>
                <h1 className="mt-3 text-4xl sm:text-5xl">{title}</h1>
                <div className="prose prose-invert mt-10 max-w-none text-sm leading-7 text-muted-foreground">
                    {children}
                </div>
            </main>
            <Footer />
        </div>
    )
}
