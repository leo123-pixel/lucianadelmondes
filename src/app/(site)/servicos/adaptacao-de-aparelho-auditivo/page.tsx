import { ServicoChamada } from "@/components/servicos/servico-chamada";
import { ServicoHero } from "@/components/servicos/servico-hero";
import { type Passo, ServicoPassos } from "@/components/servicos/servico-passos";
import { SeloBeltone } from "@/components/site/selo-beltone";
import { Button } from "@/components/ui/button";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Section } from "@/components/ui/section";
import { AVISO_INDICACAO } from "@/content/avisos";
import { metadadosDaPagina } from "@/lib/seo/metadados";
import { AGENDAR_HREF } from "@/content/agendamento";

// Título e descrição da tabela do E13 (SE-01).
export const metadata = metadadosDaPagina({
  caminho: "/servicos/adaptacao-de-aparelho-auditivo",
  titulo: "Adaptação de aparelho auditivo | Plenitude Centro Auditivo",
  descricao:
    "Seleção a partir da avaliação, teste na clínica e adaptação de aparelhos auditivos Beltone, com retornos de acompanhamento em Campo Grande (MS).",
});

/** As quatro etapas da adaptação, nesta ordem (PG-05 AC1). */
const ETAPAS: Passo[] = [
  {
    numero: "I",
    titulo: "Seleção a partir da avaliação",
    texto:
      "O aparelho é escolhido a partir do resultado da sua avaliação auditiva, da sua rotina e do que você sente falta de ouvir.",
  },
  {
    numero: "II",
    titulo: "Teste do aparelho",
    texto:
      "Você experimenta o aparelho na clínica, em situações parecidas com as do seu dia, e tira as dúvidas antes de decidir.",
  },
  {
    numero: "III",
    titulo: "Ajuste fino",
    texto:
      "Regulamos o aparelho para a sua audição e o seu conforto, e mostramos com calma como usar, limpar e carregar.",
  },
  {
    numero: "IV",
    titulo: "Acompanhamento em etapas",
    texto:
      "Acostumar-se aos sons de novo leva um tempo. Os retornos acompanham essa fase, com novos ajustes sempre que for preciso.",
  },
];

/** Adaptação de aparelho auditivo (PG-05): as etapas, a vitrine Beltone e o aviso. */
export default function AdaptacaoDeAparelho() {
  return (
    <>
      <ServicoHero
        path="/servicos/adaptacao-de-aparelho-auditivo"
        titulo="Adaptação de aparelho auditivo"
        destaque="Um aparelho escolhido para a sua rotina."
        foto="[Foto do ensaio: ajuste de aparelho na sala de adaptação]"
      >
        Da seleção ao acompanhamento, cada etapa é feita com a fonoaudióloga, a partir da sua
        avaliação auditiva.
      </ServicoHero>

      <Section
        surface="dark"
        aria-labelledby="adaptacao-etapas"
        className="border-t border-surface"
      >
        <div className="mx-auto flex max-w-[45rem] flex-col gap-12 lg:mx-[6.75rem]">
          <div className="reveal flex flex-col gap-[18px]">
            <Eyebrow>Passo a passo</Eyebrow>
            <h2 id="adaptacao-etapas" className="m-0 text-h2">
              Como a adaptação acontece
            </h2>
          </div>
          <ServicoPassos passos={ETAPAS} />
        </div>
      </Section>

      <Section surface="light" aria-labelledby="adaptacao-beltone">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div className="reveal flex flex-col items-start gap-6">
            <Eyebrow>Representante oficial Beltone</Eyebrow>
            <h2 id="adaptacao-beltone" className="m-0 text-h2 text-accent">
              Tecnologia Beltone, ajustada na própria clínica
            </h2>
            <p className="m-0 max-w-[38rem] text-body text-muted">
              Trabalhamos com a linha Beltone, com ajuste remoto pelo app e assistência aqui na
              clínica. Na vitrine você conhece os modelos antes da conversa.
            </p>
            <Button href="/aparelhos-auditivos" arrow className="w-full sm:w-auto">
              Ver aparelhos Beltone
            </Button>
          </div>
          <div className="reveal flex flex-col items-start gap-6 border-t border-surface pt-8 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-16">
            <SeloBeltone tom="claro" />
            <p className="m-0 max-w-[32rem] text-body" data-aviso-indicacao="">
              {AVISO_INDICACAO}
            </p>
          </div>
        </div>
      </Section>

      <ServicoChamada titulo="O primeiro passo é a avaliação auditiva">
        <Button href={AGENDAR_HREF} className="w-full sm:w-auto">
          <span className="sm:hidden">Agende sua avaliação</span>
          <span className="hidden sm:inline">Agende sua avaliação auditiva</span>
        </Button>
      </ServicoChamada>
    </>
  );
}
