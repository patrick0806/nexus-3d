import type { Metadata } from "next"

import { AuthPageShell } from "@/components/auth/auth-page-shell"
import { PasswordRecoveryForm } from "@/components/auth/password-recovery-form"

export const metadata: Metadata = {
  title: "Recuperar senha",
  robots: { index: false, follow: false },
}

export default function RecoverPasswordPage() {
  return (
    <AuthPageShell
      eyebrow="Acesso seguro"
      title="Recupere sua senha"
      description="Informe o e-mail da sua conta e enviaremos um link para você criar uma nova senha."
    >
      <PasswordRecoveryForm />
    </AuthPageShell>
  )
}
