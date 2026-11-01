import Link from "next/link"

import { RegisterForm } from "@/components/auth/register-form"

export const metadata = { title: "Criar conta" }

export default function RegisterPage() {
    return (
        <main className="grid min-h-screen place-items-center bg-background px-6 py-12">
            <div className="w-full max-w-md">
                <Link href="/" className="font-display text-lg tracking-[.16em]">
                    GEEKNIZADO
                </Link>
                <div className="mt-10 rounded-2xl border border-border bg-card p-6 shadow-2xl shadow-black/10 sm:p-8">
                    <p className="text-[10px] font-bold tracking-[.22em] text-primary uppercase">
                        Faça parte da Geeknizado
                    </p>
                    <h1 className="mt-2 text-3xl">Crie sua conta</h1>
                    <p className="mt-3 text-sm text-muted-foreground">
                        Salve seus dados e acompanhe suas próximas descobertas.
                    </p>
                    <RegisterForm />
                </div>
            </div>
        </main>
    )
}
