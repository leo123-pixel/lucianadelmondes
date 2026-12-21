import { ServicoChamada } from "@/components/servicos/servico-chamada";
import { ServicoHero } from "@/components/servicos/servico-hero";
import { type Topico, ServicoTopicos } from "@/components/servicos/servico-topicos";
import { WhatsAppLink } from "@/components/site/whatsapp-link";
import { Button } from "@/components/ui/button";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Section } from "@/components/ui/section";
import { whatsappMessageFor } from "@/content/whatsapp";
import { metadadosDaPagina } from "@/lib/seo/metadados";
import { AGENDAR_HREF } from "@/content/agendamento";

// Título e descrição da tabela do E13 (SE-01).
export const metadata = metadadosDaPagina({
  caminho: "/servicos/tampoes-personalizados",
  titulo: "Tampões personalizados | Plenitude Centro Auditivo",
  descricao:
    "Tampões e protetores moldados ao seu ouvido para natação, proteção da água, ruído no trabalho e pré-molde para ponto musical, em Campo Grande (MS).",
});

const PATH = "/servicos/tampoes-personalizados";

/** Os quatro usos (PG-07 AC1). */
const USOS: Topico[] = [
  {
    titulo: "Pré ou pós-cirúrgico",
    texto: "Para proteger o ouvido da água no período indicado pelo seu médico.",
  },
  {
    titulo: "Proteção no trabalho (EPI)",
    texto: "Protetor auricular sob medida para quem trabalha exposto a ruído.",
  },
  {
    titulo: "Natação",
    texto: "Tampão moldado ao seu ouvido para nadar com mais conforto.",
  },
  {
    titulo: "Pré-molde para ponto musical",
    texto: "Molde do ouvido para o fone de retorno (in-ear) de músicos e cantores.",
  },
];

/** Tampões personalizados (PG-07). */
export default function TampoesPersonalizados() {
  return (
    <>
      <ServicoHero
        path={PATH}
        titulo="Tampões personalizados"
        destaque="Feitos a partir do molde do seu ouvido."
        foto="[Foto do ensaio: tampões de silicone sob medida]"
      >
        Silicone sob medida para proteger a audição no trabalho, na água e no palco.
      </ServicoHero>

      <Section surface="light" aria-labelledby="tampoes-usos">
        <div className="flex flex-col gap-10 md:gap-14">
          <div className="reveal flex max-w-[47.5rem] flex-col gap-[18px]">
            <Eyebrow>Para que servem</Eyebrow>
            <h2 id="tampoes-usos" className="m-0 text-h2 text-accent">
              Quatro usos, um molde do seu ouvido
            </h2>
          </div>
          <ServicoTopicos topicos={USOS} colunas={2} />
        </div>
      </Section>

      <ServicoChamada titulo="Conte para que você precisa do tampão">
        <WhatsAppLink
          message={whatsappMessageFor(PATH)}

          className="w-full sm:w-auto"
        >
          Conversar no WhatsApp
        </WhatsAppLink>
        <Button href={AGENDAR_HREF} variant="outline" className="w-full sm:w-auto">
          <span className="sm:hidden">Agende sua avaliação</span>
          <span className="hidden sm:inline">Agende sua avaliação auditiva</span>
        </Button>
      </ServicoChamada>
    </>
  );
}
