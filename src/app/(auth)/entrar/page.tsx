import { LoginForm } from "@/components/auth/login-form"
import Link from "next/link"



export const metadata = { title: "Entrar" }

export default function LoginPage() {
    return (
        <main className="grid min-h-screen place-items-center bg-background px-6 py-12">
            <div className="w-full max-w-md">
                <Link href="/" className="font-display text-lg tracking-[.16em]">
                    GEEKNIZADO
                </Link>
                <div className="mt-10 rounded-2xl border border-border bg-card p-6 shadow-2xl shadow-black/10 sm:p-8">
                    <p className="text-[10px] font-bold tracking-[.22em] text-primary uppercase">
                        Bem-vindo de volta
                    </p>
                    <h1 className="mt-2 text-3xl">Entre no seu universo</h1>
                    <p className="mt-3 text-sm text-muted-foreground">
                        Acompanhe seus pedidos e descubra novas peças.
                    </p>
                    <LoginForm />
                </div>
            </div>
        </main>
    )
}
