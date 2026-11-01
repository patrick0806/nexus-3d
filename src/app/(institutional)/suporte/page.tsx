import { InstitutionalPage } from "@/components/structure/institutional-page"

export const metadata = { title: "Suporte ao cliente" }

export default function SupportPage() {
  return (
    <InstitutionalPage eyebrow="Atendimento" title="Suporte ao cliente">
      <p>
        Precisa de ajuda com um produto, pedido, pagamento ou entrega? Fale com
        a nossa equipe por e-mail.
      </p>
      <div className="mt-8 rounded-2xl border border-border bg-card p-6">
        <p className="text-xs font-bold tracking-widest text-primary uppercase">
          Canal oficial
        </p>
        <p className="mt-3 text-2xl text-foreground">
          <a
            href="mailto:suporte@geeknizado.com.br"
            className="text-primary hover:underline"
          >
            suporte@geeknizado.com.br
          </a>
        </p>
        <p className="mt-3">
          Atendimento de segunda a sexta, das 9h às 18h, em dias úteis.
        </p>
        <p className="mt-4 text-sm">
          Para agilizar, envie o número do pedido, e-mail da compra e uma
          descrição do que aconteceu. Nunca envie senha, número completo do
          cartão ou CVV.
        </p>
      </div>
      <h2 className="mt-10 text-xl text-foreground">Prazos de resposta</h2>
      <p className="mt-3">
        Responderemos dentro do horário comercial. Solicitações recebidas fora
        do horário serão consideradas a partir do próximo dia útil.
      </p>
      <h2 className="mt-10 text-xl text-foreground">Assuntos de privacidade</h2>
      <p className="mt-3">
        O mesmo canal atende pedidos de acesso, correção e demais direitos
        relacionados a dados pessoais. Consulte a{" "}
        <a href="/privacidade" className="text-primary hover:underline">
          Política de privacidade e LGPD
        </a>
        .
      </p>
    </InstitutionalPage>
  )
}
