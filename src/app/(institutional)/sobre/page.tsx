import { InstitutionalPage } from "@/components/structure/institutional-page"

export const metadata = { title: "Sobre a Geeknizado" }
export default function AboutPage() {
  return (
    <InstitutionalPage
      eyebrow="A Geeknizado"
      title="Objetos para mundos que merecem existir."
    >
      <p>
        A Geeknizado cria peças impressas em 3D para mesas de RPG, setups gamer
        e coleções com personalidade.
      </p>
      <h2 className="mt-10 text-xl text-foreground">
        Design que participa da história
      </h2>
      <p className="mt-3">
        Cada produto é pensado para ser usado, exibido e lembrado: com presença
        visual, acabamento cuidadoso e produção consciente.
      </p>
    </InstitutionalPage>
  )
}
