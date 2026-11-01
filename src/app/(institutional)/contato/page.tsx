import { InstitutionalPage } from "@/components/structure/institutional-page"

export const metadata = { title: "Contato" }
export default function ContactPage() {
  return (
    <InstitutionalPage eyebrow="Fale com a gente" title="Contato">
      <p>
        Estamos aqui para ajudar com dúvidas sobre produtos, pedidos,
        pagamentos, entregas, trocas e devoluções.
      </p>
      <div className="mt-8 rounded-2xl border border-border bg-card p-6">
        <p className="text-xs font-bold tracking-widest text-primary uppercase">
          Atendimento ao cliente
        </p>
        <p className="mt-3 text-lg text-foreground">
          <a
            href="mailto:suporte@geeknizado.com.br"
            className="text-primary hover:underline"
          >
            suporte@geeknizado.com.br
          </a>
        </p>
        <p className="mt-2">Segunda a sexta, das 9h às 18h, em dias úteis.</p>
        <p className="mt-4 text-xs">
          Ao entrar em contato sobre um pedido, informe o número do pedido e o
          e-mail usado na compra. Não envie senha, número completo do cartão ou
          código de segurança.
        </p>
      </div>
      <p className="mt-8">
        Para solicitações relacionadas aos seus dados pessoais, este mesmo
        endereço funciona como canal de atendimento aos direitos previstos na
        nossa{" "}
        <a href="/privacidade" className="text-primary hover:underline">
          Política de privacidade
        </a>
        .
      </p>
    </InstitutionalPage>
  )
}
