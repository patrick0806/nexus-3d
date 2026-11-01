import type { Metadata } from "next"

import { AuthPageShell } from "@/components/auth/auth-page-shell"
import { PasswordResetForm } from "@/components/auth/password-reset-form"

export const metadata: Metadata = {
  title: "Redefinir senha",
  robots: { index: false, follow: false },
}

export default function ResetPasswordPage() {
  return (
    <AuthPageShell
      eyebrow="Acesso seguro"
      title="Crie uma nova senha"
      description="Escolha uma senha forte para voltar a acessar sua conta."
    >
      <PasswordResetForm />
    </AuthPageShell>
  )
}
