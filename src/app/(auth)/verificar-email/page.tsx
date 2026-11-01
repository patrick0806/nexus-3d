import type { Metadata } from "next"

import { AuthPageShell } from "@/components/auth/auth-page-shell"
import { EmailVerificationPanel } from "@/components/auth/email-verification-panel"

export const metadata: Metadata = {
  title: "Verificar e-mail",
  robots: { index: false, follow: false },
}

export default function VerifyEmailPage() {
  return (
    <AuthPageShell
      eyebrow="Sua conta"
      title="Verifique seu e-mail"
      description="A confirmação ajuda a proteger sua conta e garante que você receba as comunicações importantes."
    >
      <EmailVerificationPanel />
    </AuthPageShell>
  )
}
