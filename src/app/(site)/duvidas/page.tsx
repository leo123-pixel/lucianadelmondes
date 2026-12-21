import { ServicoChamada } from "@/components/servicos/servico-chamada";
import { Accordion } from "@/components/ui/accordion";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { WhatsAppLink } from "@/components/site/whatsapp-link";
import { Button } from "@/components/ui/button";
import { Eyebrow, FioDourado } from "@/components/ui/eyebrow";
import { Section } from "@/components/ui/section";
import { FAQ, type FaqTema } from "@/content/faq";
import { DEFAULT_WHATSAPP_MESSAGE } from "@/content/whatsapp";
import { JsonLd } from "@/components/site/json-ld";
import { metadadosDaPagina } from "@/lib/seo/metadados";
import { duvidasSchema } from "@/lib/seo/schema";
import { AGENDAR_HREF } from "@/content/agendamento";

// Título e descrição da tabela do E13 (SE-01).
export const metadata = metadadosDaPagina({
  caminho: "/duvidas",
  titulo: "Dúvidas sobre audição e aparelhos auditivos | Plenitude Centro Auditivo",
  descricao:
    "Respostas sobre perda auditiva, avaliação auditiva e aparelhos auditivos, da Plenitude Centro Auditivo, em Campo Grande (MS).",
});

const GRUPOS: Array<{ tema: FaqTema; titulo: string }> = [
  { tema: "queixa", titulo: "Sinais e primeiros passos" },
  { tema: "avaliacao", titulo: "A avaliação auditiva" },
  { tema: "aparelho", titulo: "Aparelho auditivo" },
];

/** Dúvidas frequentes (PG-09): todas as perguntas de content/faq.ts, por tema. */
export default function Duvidas() {
  return (
    <>
      {/* As mesmas perguntas e respostas da página, como FAQPage (SE-03, AC 4). */}
      <JsonLd
        dados={duvidasSchema(GRUPOS.flatMap(({ tema }) => FAQ.filter((q) => q.tema === tema)))}
      />
      <Section
        surface="dark"
        spacing="none"
        aria-labelledby="duvidas-titulo"
        className="pt-10 pb-section-sm md:pt-14"
      >
        <div className="flex max-w-[50rem] flex-col items-start gap-7">
          <Breadcrumb
            levels={[
              { label: "Início", href: "/" },
              { label: "Dúvidas", href: "/duvidas" },
            ]}
          />
          <Eyebrow>Antes de agendar</Eyebrow>
          <h1 id="duvidas-titulo" className="m-0 text-h1 max-sm:text-[2.5rem]">
            Dúvidas frequentes
          </h1>
          <FioDourado size="longo" />
          <p className="m-0 text-lead text-muted">
            Respostas diretas sobre audição, a avaliação e o aparelho auditivo. Se a sua dúvida não
            estiver aqui, fale com a gente pelo WhatsApp.
          </p>
        </div>
      </Section>

      <Section surface="light" aria-label="Perguntas e respostas">
        <div className="mx-auto flex max-w-[60rem] flex-col gap-16" data-duvidas="">
          {GRUPOS.map(({ tema, titulo }) => (
            <div key={tema} className="flex flex-col gap-6">
              <h2 className="m-0 text-[1.75rem] leading-[1.2] text-accent md:text-[2.25rem]">
                {titulo}
              </h2>
              <Accordion items={FAQ.filter((q) => q.tema === tema)} />
            </div>
          ))}
        </div>
      </Section>

      <ServicoChamada titulo="Ainda com dúvida? Conversamos com você">
        <Button href={AGENDAR_HREF} className="w-full sm:w-auto">
          <span className="sm:hidden">Agende sua avaliação</span>
          <span className="hidden sm:inline">Agende sua avaliação auditiva</span>
        </Button>
        <WhatsAppLink
          message={DEFAULT_WHATSAPP_MESSAGE}
          variant="outline"
          className="w-full sm:w-auto"
        >
          Conversar no WhatsApp
        </WhatsAppLink>
      </ServicoChamada>
    </>
  );
}
