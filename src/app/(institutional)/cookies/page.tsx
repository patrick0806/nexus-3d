import { InstitutionalPage } from "@/components/structure/institutional-page"

export const metadata = { title: "Cookies" }
export default function CookiesPage() {
  return (
    <InstitutionalPage eyebrow="Transparência" title="Uso de cookies">
      <p>
        Cookies e tecnologias semelhantes ajudam a lembrar preferências e manter
        a loja segura. Também usamos armazenamento local no navegador para
        manter o carrinho entre visitas.
      </p>
      <h2 className="mt-10 text-xl text-foreground">Cookies essenciais</h2>
      <p className="mt-3">
        São necessários para autenticação, segurança, funcionamento do checkout
        e prevenção de fraude. Sem eles, algumas funções da loja podem não
        funcionar.
      </p>
      <h2 className="mt-10 text-xl text-foreground">
        Armazenamento do carrinho
      </h2>
      <p className="mt-3">
        Os itens e o cupom aplicado podem ser armazenados localmente no seu
        navegador para preservar o carrinho. Você pode remover esses dados
        limpando o armazenamento do site ou usando as opções do próprio
        carrinho.
      </p>
      <h2 className="mt-10 text-xl text-foreground">Controle</h2>
      <p className="mt-3">
        Você pode bloquear ou apagar cookies nas configurações do navegador. Se
        adicionarmos cookies de análise ou marketing, informaremos a finalidade
        e solicitaremos o consentimento quando necessário.
      </p>
    </InstitutionalPage>
  )
}
