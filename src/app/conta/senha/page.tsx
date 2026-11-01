"use client"

import Link from "next/link"

import { PasswordRecoveryForm } from "@/components/auth/password-recovery-form"
import { Footer } from "@/components/structure/footer"
import { Header } from "@/components/structure/header"
import { useSession } from "@/hooks/use-session"

export default function PasswordPage() {
  const { data: user } = useSession()
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="mx-auto max-w-xl px-6 py-14">
        <Link
          href="/conta"
          className="text-xs font-bold tracking-widest text-muted-foreground uppercase hover:text-primary"
        >
          ← Minha conta
        </Link>
        <h1 className="mt-7 text-4xl">Editar senha</h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          Por segurança, enviaremos um link para{" "}
          {user?.email ? (
            <strong className="text-foreground">{user.email}</strong>
          ) : (
            "o e-mail da sua conta"
          )}
          . Abra o link recebido para criar uma nova senha.
        </p>
        <PasswordRecoveryForm initialEmail={user?.email ?? ""} accountMode />
      </main>
      <Footer />
    </div>
  )
}
