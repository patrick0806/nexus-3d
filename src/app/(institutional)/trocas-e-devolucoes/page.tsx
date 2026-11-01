import { InstitutionalPage } from "@/components/structure/institutional-page"

export const metadata = { title: "Trocas e devoluções" }

export default function ReturnsPage() {
  return (
    <InstitutionalPage eyebrow="Compra segura" title="Trocas e devoluções">
      <p>
        Queremos que sua experiência seja boa do começo ao fim. Se precisar
        solicitar uma troca ou devolução, entre em contato pelo e-mail{" "}
        <a
          href="mailto:suporte@geeknizado.com.br"
          className="text-primary hover:underline"
        >
          suporte@geeknizado.com.br
        </a>
        .
      </p>
      <h2 className="mt-10 text-xl text-foreground">Desistência da compra</h2>
      <p className="mt-3">
        Você pode solicitar a devolução por arrependimento em até 7 dias
        corridos contados do recebimento do produto. Como uma condição adicional
        de atendimento, a Geeknizado também recebe solicitações em até 7 dias
        úteis após a entrega, quando esse prazo for mais favorável ao cliente.
      </p>
      <h2 className="mt-10 text-xl text-foreground">
        Produto com defeito ou divergência
      </h2>
      <p className="mt-3">
        Se o produto chegar com defeito, avariado ou diferente do pedido, envie
        fotos e o número do pedido assim que possível. Avaliaremos o caso e
        orientaremos a solução adequada, como reparo, substituição ou
        restituição, conforme a legislação aplicável.
      </p>
      <h2 className="mt-10 text-xl text-foreground">Condições</h2>
      <p className="mt-3">
        O produto deve ser devolvido com os acessórios e, quando possível, na
        embalagem original. Não envie o produto sem receber as instruções da
        equipe. Custos e logística serão avaliados conforme o motivo da
        solicitação e os direitos aplicáveis.
      </p>
      <h2 className="mt-10 text-xl text-foreground">Cupons promocionais</h2>
      <p className="mt-3">
        O desconto de um cupom não é convertido em dinheiro. Em uma devolução, o
        reembolso considera o valor efetivamente pago pelo cliente. Assim, uma
        compra integralmente paga com cupom de 100% não gera valor em dinheiro a
        ser restituído, sem impedir a análise de defeitos, divergências ou
        outros direitos previstos em lei.
      </p>
      <h2 className="mt-10 text-xl text-foreground">Como solicitar</h2>
      <p className="mt-3">
        Envie um e-mail para{" "}
        <a
          href="mailto:suporte@geeknizado.com.br"
          className="text-primary hover:underline"
        >
          suporte@geeknizado.com.br
        </a>
        , de segunda a sexta, das 9h às 18h, com número do pedido, e-mail da
        compra, motivo da solicitação e fotos quando necessário.
      </p>
    </InstitutionalPage>
  )
}
