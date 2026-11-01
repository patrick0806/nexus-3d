import { InstitutionalPage } from "@/components/structure/institutional-page"

export const metadata = { title: "Privacidade e LGPD" }
export default function PrivacyPage() {
  return (
    <InstitutionalPage eyebrow="Privacidade" title="Privacidade e LGPD">
      <p>
        Na Geeknizado, tratamos dados pessoais apenas para operar a loja,
        processar pedidos, entregar produtos, prestar atendimento e manter a
        segurança da plataforma.
      </p>
      <h2 className="mt-10 text-xl text-foreground">Quais dados tratamos</h2>
      <p className="mt-3">
        Podemos tratar nome, e-mail, telefone, CPF, endereço de entrega, dados
        da conta, histórico de pedidos, informações de atendimento, endereço IP
        e dados técnicos necessários para segurança. Os dados completos do
        cartão são tratados pelo gateway de pagamento e não são armazenados pela
        Geeknizado.
      </p>
      <h2 className="mt-10 text-xl text-foreground">
        Finalidades e compartilhamentos
      </h2>
      <p className="mt-3">
        Usamos esses dados para criar e proteger sua conta, calcular frete,
        processar pagamentos, emitir documentos quando necessário, entregar
        pedidos, enviar comunicações transacionais e responder solicitações.
        Compartilhamos somente o necessário com o gateway de pagamento,
        transportadoras ou operadores logísticos, provedores de e-mail,
        hospedagem e autoridades quando houver obrigação legal.
      </p>
      <h2 className="mt-10 text-xl text-foreground">Bases legais e retenção</h2>
      <p className="mt-3">
        O tratamento pode se apoiar na execução do contrato de compra, no
        cumprimento de obrigações legais, no exercício regular de direitos, na
        segurança da plataforma e, quando aplicável, no consentimento. Mantemos
        os dados pelo período necessário à finalidade e às obrigações legais;
        depois disso, eliminamos ou anonimizamos os dados quando possível.
      </p>
      <h2 className="mt-10 text-xl text-foreground">Seus direitos</h2>
      <p className="mt-3">
        Você pode solicitar confirmação e acesso aos dados, correção,
        informações sobre compartilhamento, portabilidade quando aplicável,
        oposição, revogação de consentimento e eliminação nos casos permitidos
        pela legislação. Envie sua solicitação para{" "}
        <a
          href="mailto:suporte@geeknizado.com.br"
          className="text-primary hover:underline"
        >
          suporte@geeknizado.com.br
        </a>
        . Podemos pedir informações para confirmar sua identidade e proteger sua
        conta.
      </p>
      <h2 className="mt-10 text-xl text-foreground">Segurança e incidentes</h2>
      <p className="mt-3">
        Adotamos controles técnicos e administrativos compatíveis com o risco,
        incluindo controle de acesso, autenticação, proteção de credenciais e
        integração segura com fornecedores. Se ocorrer um incidente relevante
        envolvendo dados pessoais, faremos a avaliação e as comunicações
        exigidas pela legislação.
      </p>
      <p className="mt-10 text-xs">
        Última atualização: 20 de outubro de 2026.
      </p>
    </InstitutionalPage>
  )
}
