import { ServicoChamada } from "@/components/servicos/servico-chamada";
import { CardServico } from "@/components/site/card-servico";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { WhatsAppLink } from "@/components/site/whatsapp-link";
import { Button } from "@/components/ui/button";
import { Eyebrow, FioDourado } from "@/components/ui/eyebrow";
import { Section } from "@/components/ui/section";
import { DEFAULT_WHATSAPP_MESSAGE } from "@/content/whatsapp";
import { metadadosDaPagina } from "@/lib/seo/metadados";
import { AGENDAR_HREF } from "@/content/agendamento";

// Título e descrição da tabela do E13 (SE-01).
export const metadata = metadadosDaPagina({
  caminho: "/servicos",
  titulo: "Serviços | Plenitude Centro Auditivo",
  descricao:
    "Avaliação auditiva, adaptação de aparelho auditivo, manutenção e acompanhamento e tampões personalizados em Campo Grande (MS).",
});

/** Índice de serviços (PG-08): os quatro, com a avaliação em destaque. */
export default function Servicos() {
  return (
    <>
      <Section surface="dark" aria-labelledby="servicos-titulo" data-servicos="">
        <div className="flex flex-col gap-10 md:gap-14">
          <div className="flex max-w-[50rem] flex-col items-start gap-7">
            <Breadcrumb
              levels={[
                { label: "Início", href: "/" },
                { label: "Serviços", href: "/servicos" },
              ]}
            />
            <Eyebrow>Como cuidamos da sua audição</Eyebrow>
            <h1 id="servicos-titulo" className="m-0 text-h1 max-sm:text-[2.5rem]">
              Serviços
            </h1>
            <FioDourado size="longo" />
            <p className="m-0 text-lead text-muted">
              Do primeiro exame ao acompanhamento do aparelho, cada etapa com a fonoaudióloga, a
              partir da sua avaliação auditiva.
            </p>
          </div>
          <div className="flex flex-col gap-3.5 md:gap-5">
            <CardServico
              numero="01"
              titulo="Avaliação auditiva"
              texto="Antes de tratar, entender. Audiometria e exames complementares com tempo para ouvir a sua história e explicar cada resultado."
              href="/servicos/avaliacao-auditiva"
              destaque={{ convite: "Saiba como funciona" }}
              className="reveal md:min-h-[320px]"
            />
            <div className="grid grid-cols-1 gap-3.5 md:grid-cols-3 md:gap-5">
              <CardServico
                numero="02"
                titulo="Adaptação de aparelho auditivo"
                texto="Seleção, teste, ajuste fino e acompanhamento de aparelhos Beltone, a partir da sua avaliação."
                href="/servicos/adaptacao-de-aparelho-auditivo"
                className="reveal"
              />
              <CardServico
                numero="03"
                titulo="Manutenção e acompanhamento"
                texto="Revisões, limpeza e ajustes, inclusive remotos pelo app Beltone, para quem já usa aparelho."
                href="/servicos/manutencao-e-acompanhamento"
                className="reveal"
              />
              <CardServico
                numero="04"
                titulo="Tampões personalizados"
                texto="Silicone sob medida para natação, uso como EPI, pré ou pós-cirúrgico e pré-molde para ponto musical."
                href="/servicos/tampoes-personalizados"
                className="reveal"
              />
            </div>
          </div>
        </div>
      </Section>

      <ServicoChamada titulo="Na dúvida, comece pela avaliação">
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
