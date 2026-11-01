import { InstitutionalPage } from "@/components/structure/institutional-page"

export const metadata = { title: "Termos de uso" }
export default function TermsPage() {
  return (
    <InstitutionalPage eyebrow="Legal" title="Termos de uso">
      <p>
        Ao navegar ou comprar na Geeknizado, você concorda com estes termos e
        com a nossa{" "}
        <a href="/privacidade" className="text-primary hover:underline">
          Política de privacidade
        </a>
        .
      </p>
      <h2 className="mt-10 text-xl text-foreground">Conta e compras</h2>
      <p className="mt-3">
        Você é responsável pela veracidade dos dados informados e pela segurança
        da sua senha. Os preços, condições, disponibilidade e prazo estimado são
        apresentados antes da confirmação do pedido. A confirmação do pedido
        depende da aprovação do pagamento e da disponibilidade do produto.
      </p>
      <h2 className="mt-10 text-xl text-foreground">Pagamento e entrega</h2>
      <p className="mt-3">
        Os pagamentos são processados por gateway especializado. A Geeknizado
        não solicita nem armazena a senha do cartão. O endereço informado no
        checkout é usado para cotação e entrega; o pedido pode ser acompanhado
        pela área da conta e pelos e-mails transacionais.
      </p>
      <h2 className="mt-10 text-xl text-foreground">Cupons e promoções</h2>
      <p className="mt-3">
        Cada cupom possui regras próprias de validade, limite de uso, valor
        mínimo e produtos elegíveis. Um desconto promocional não pode ser
        convertido em dinheiro. Em caso de cancelamento ou devolução, o
        reembolso considera o valor efetivamente pago, sem transformar um cupom
        de 100% em crédito ou valor em espécie, sem prejuízo dos direitos legais
        aplicáveis.
      </p>
      <h2 className="mt-10 text-xl text-foreground">
        Trocas, devoluções e defeitos
      </h2>
      <p className="mt-3">
        As regras estão detalhadas em{" "}
        <a href="/trocas-e-devolucoes" className="text-primary hover:underline">
          Trocas e devoluções
        </a>
        . Nada nestes termos limita direitos garantidos pela legislação de
        proteção ao consumidor.
      </p>
      <h2 className="mt-10 text-xl text-foreground">Propriedade e uso</h2>
      <p className="mt-3">
        As imagens, textos, identidade visual e demais conteúdos da Geeknizado
        pertencem à loja ou aos respectivos titulares e não podem ser
        reproduzidos comercialmente sem autorização.
      </p>
      <h2 className="mt-10 text-xl text-foreground">Atendimento</h2>
      <p className="mt-3">
        Dúvidas, pedidos e solicitações devem ser encaminhados para{" "}
        <a
          href="mailto:suporte@geeknizado.com.br"
          className="text-primary hover:underline"
        >
          suporte@geeknizado.com.br
        </a>
        , de segunda a sexta, das 9h às 18h, em dias úteis.
      </p>
      <p className="mt-10 text-xs">
        Última atualização: 20 de outubro de 2026.
      </p>
    </InstitutionalPage>
  )
}
