import Image from "next/image";
import Link from "next/link";
import { ComSettings, enderecoLinha } from "@/components/site/com-settings";
import { PhoneLink } from "@/components/site/phone-link";
import { Assinatura } from "@/components/ui/assinatura";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Section } from "@/components/ui/section";
import type { PublicSettings } from "@/content/site";
import { ClinicaJsonLd, JsonLd } from "@/components/site/json-ld";
import { urlDoSite } from "@/lib/seo/dominio";
import { metadadosDaPagina } from "@/lib/seo/metadados";
import { fundadoraSchema } from "@/lib/seo/schema";

// Título e descrição da tabela do E13 (SE-01).
export const metadata = metadadosDaPagina({
  caminho: "/a-clinica",
  titulo: "A clínica | Plenitude Centro Auditivo",
  descricao:
    "Conheça a Plenitude Centro Auditivo e a fonoaudióloga Luciana Delmondes, fundadora da clínica, em Campo Grande (MS). Representante oficial Beltone.",
});

/** Endereço e fixo de "Onde estamos". */
function OndeEstamos({ settings }: { settings: PublicSettings }) {
  return (
    <>
      <p className="m-0 text-body-sm text-muted">
        {enderecoLinha(settings)} · CEP {settings.address_zip}
      </p>
      <PhoneLink
        phone={settings.phone_landline}
        line="landline"
        className="inline-flex min-h-11 items-center font-ui text-ui tracking-[0.2em] text-accent uppercase underline-offset-4 hover:underline"
      />
    </>
  );
}

const LINHA_DO_TEMPO = [
  {
    marco: "2001",
    texto: "Graduação em Fonoaudiologia pela Universidade Católica Dom Bosco.",
  },
  {
    marco: "SENAC",
    texto:
      "Docente no curso de Segurança no Trabalho: oratória, cuidados com a voz no uso profissional e perda auditiva induzida por ruído.",
  },
  { marco: "Hoje", texto: "Diagnóstico auditivo e adaptação de aparelhos auditivos." },
];

const TRES_PALAVRAS = [
  { palavra: "Acolhimento", texto: "Ouvir a dor do paciente antes de qualquer exame." },
  { palavra: "Experiência", texto: "24 anos dedicados à audição." },
  { palavra: "Dedicação", texto: "Acompanhamento em cada etapa do tratamento." },
];

/**
 * A clínica (PG-03), na ordem da captura a-clinica. A voz da Luciana fica só na seção
 * `data-founder`; o resto fala como clínica. A linha do tempo não cita palestras em
 * empresas nem Audibel (AD-024).
 */
export default function AClinica() {
  return (
    <>
      {/* Dados estruturados da clínica e da fundadora (SE-03). */}
      <ClinicaJsonLd />
      <JsonLd dados={fundadoraSchema(urlDoSite())} />
      <Section
        surface="dark"
        spacing="none"
        aria-labelledby="clinica-titulo"
        className="pt-10 pb-section-sm md:pt-20 md:pb-section"
      >
        <div className="grid items-center gap-10 md:grid-cols-[minmax(0,26rem)_1fr] md:gap-[4.5rem] lg:grid-cols-[39rem_1fr]">
          {/* Foto real da Luciana enviada pela clínica (2026-12-21), no quadro da captura. */}
          <div
            data-clinica-foto=""
            className="relative aspect-[624/780] w-full overflow-hidden rounded-card rounded-br-[60%] border border-surface bg-grafite"
          >
            <Image
              src="/img/fundadora/luciana-aparelho.webp"
              alt="Luciana Delmondes, fonoaudióloga, segurando um aparelho auditivo receptor no canal"
              width={800}
              height={1199}
              priority
              unoptimized
              sizes="(min-width: 1024px) 39rem, (min-width: 768px) 26rem, 100vw"
              className="absolute inset-0 h-full w-full object-cover object-[50%_40%]"
            />
          </div>
          <div className="flex flex-col items-start gap-6">
            <Eyebrow>A clínica</Eyebrow>
            <h1 id="clinica-titulo" className="m-0 text-h1 max-sm:text-[2.5rem]">
              Ouça a vida em plenitude
            </h1>
            <p className="m-0 max-w-[39rem] text-lead text-muted">
              A Plenitude Centro Auditivo nasceu de 24 anos de atendimento da fonoaudióloga Luciana
              Delmondes: um lugar para avaliar, escolher e acompanhar o cuidado com a audição, com
              tempo para ouvir a sua história.
            </p>
            <div className="flex flex-col gap-3">
              <Assinatura>Luciana Delmondes</Assinatura>
              <p className="m-0 font-ui text-eyebrow tracking-[0.2em] text-muted uppercase">
                Fundadora · Fonoaudióloga
              </p>
            </div>
          </div>
        </div>
      </Section>

      <Section
        surface="dark"
        spacing="none"
        aria-labelledby="clinica-estrutura"
        className="pb-section-sm md:pt-[7.5rem] md:pb-32"
      >
        <div className="flex flex-col gap-10 md:gap-12">
          <div className="reveal flex max-w-[47.5rem] flex-col gap-[18px]">
            <Eyebrow>Estrutura e tecnologia</Eyebrow>
            <h2 id="clinica-estrutura" className="m-0 text-h2">
              Do exame ao ajuste fino, tudo no mesmo lugar
            </h2>
          </div>
          <ul className="m-0 grid list-none grid-cols-1 gap-3.5 p-0 md:grid-cols-2 md:gap-5 lg:grid-cols-4">
            <Card as="li" tone="dark" flush className="reveal gap-[18px] p-7 md:p-9">
              <h3 className="m-0 text-[1.375rem] leading-[1.2] md:text-[1.5rem]">
                Cabine de audiometria
              </h3>
              <p className="m-0 text-body-sm text-muted">
                [Descrever equipamentos e exames realizados na clínica]
              </p>
            </Card>
            <Card as="li" tone="dark" flush className="reveal gap-[18px] p-7 md:p-9">
              <h3 className="m-0 text-[1.375rem] leading-[1.2] md:text-[1.5rem]">
                Sala de adaptação
              </h3>
              <p className="m-0 text-body-sm text-muted">
                Teste do aparelho, ajuste fino e orientação de uso com calma.
              </p>
            </Card>
            <Card as="li" tone="featured" flush className="reveal gap-[18px] p-7 md:p-9">
              <h3 className="m-0 text-[1.375rem] leading-[1.2] md:text-[1.5rem]">
                Representante oficial Beltone
              </h3>
              <p className="m-0 text-body-sm text-muted">
                Acesso à linha Beltone, com ajuste remoto pelo app e assistência na própria clínica.
              </p>
              <Link
                href="/aparelhos-auditivos"
                className="inline-flex min-h-11 items-center font-ui text-ui tracking-[0.2em] text-accent uppercase underline-offset-4 hover:underline"
              >
                Ver aparelhos <span aria-hidden="true">&nbsp;→</span>
              </Link>
            </Card>
            <Card as="li" tone="dark" flush className="reveal gap-[18px] p-7 md:p-9">
              <h3 className="m-0 text-[1.375rem] leading-[1.2] md:text-[1.5rem]">Onde estamos</h3>
              <ComSettings>{(s) => <OndeEstamos settings={s} />}</ComSettings>
            </Card>
          </ul>
        </div>
      </Section>

      <Section
        surface="dark"
        aria-label="Por que audição"
        className="bg-(--color-surface-sunken) py-section-sm md:py-36"
      >
        <blockquote className="reveal m-0 mx-auto max-w-[69rem] font-body text-[1.75rem] leading-[1.45] md:text-[3.375rem] md:leading-[1.32]">
          Ouvir é muito mais do que perceber sons. Ouvir é participar, é aprender, é trabalhar com
          segurança. É criar vínculos, tomar decisões e continuar conectado com o mundo.
        </blockquote>
      </Section>

      <Section
        surface="light"
        aria-labelledby="clinica-fundadora"
        data-founder=""
        className="md:py-32"
      >
        <div className="grid gap-14 md:grid-cols-2 md:gap-[4.5rem]">
          <div className="reveal flex flex-col gap-6">
            <Eyebrow>A fundadora · Por que audição</Eyebrow>
            <h2 id="clinica-fundadora" className="m-0 text-h2 text-accent">
              Quando alguém deixa de ouvir bem, não perde só sons
            </h2>
            <p className="m-0 text-body text-muted">
              Aos poucos, pode perder conversas, encontros, autonomia e momentos importantes ao lado
              de quem ama. Por isso escolhi dedicar minha vida profissional à reabilitação auditiva.
            </p>
            <p className="m-0 text-body text-muted">
              Cuidar da audição também é cuidar do cérebro, da autoestima e das relações. Cada
              paciente é único, com suas dores, seus receios e a sua história de vida.
            </p>
            <span aria-hidden="true" className="mt-4 border-t border-surface" />
            <blockquote className="m-0 font-body text-[1.625rem] leading-[1.45] italic">
              “Eu avalio a sua audição, mas é a sua história que orienta o meu cuidado.”
            </blockquote>
          </div>
          <ol
            data-linha-do-tempo=""
            className="reveal m-0 flex list-none flex-col gap-12 border-l border-(--color-accent-text) p-0 pl-10 md:self-start"
          >
            {LINHA_DO_TEMPO.map(({ marco, texto }, i) => (
              <li key={marco} className="relative flex flex-col gap-2">
                <span
                  aria-hidden="true"
                  className={`absolute top-3 -left-[calc(2.5rem+0.5625rem)] size-[1.0625rem] rounded-full border-2 border-(--color-accent-text) ${
                    i === LINHA_DO_TEMPO.length - 1 ? "bg-(--color-accent-text)" : "bg-off-white"
                  }`}
                />
                <h3 className="m-0 text-[2rem] leading-[1.2] text-accent">{marco}</h3>
                <p className="m-0 text-body-sm text-muted">{texto}</p>
              </li>
            ))}
          </ol>
        </div>
      </Section>

      <Section surface="dark" aria-labelledby="clinica-palavras" data-tres-palavras="">
        <div className="flex flex-col items-center gap-12">
          <h2 id="clinica-palavras" className="sr-only">
            Três palavras
          </h2>
          <p
            aria-hidden="true"
            className="m-0 font-ui text-eyebrow tracking-[0.34em] text-muted uppercase"
          >
            Três palavras
          </p>
          <ul className="m-0 grid w-full list-none border-y border-surface p-0 md:grid-cols-3">
            {TRES_PALAVRAS.map(({ palavra, texto }) => (
              <li
                key={palavra}
                className="reveal flex flex-col items-center gap-4 px-4 py-10 text-center md:px-8 md:py-12 not-last:border-b not-last:border-surface md:not-last:border-r md:not-last:border-b-0"
              >
                <h3 className="m-0 text-[1.75rem] leading-[1.1] md:text-[2.5rem]">{palavra}</h3>
                <p className="m-0 max-w-[22rem] text-body-sm text-muted">{texto}</p>
              </li>
            ))}
          </ul>
          <Button href="/agendar" className="w-full sm:w-auto">
            Agende sua avaliação auditiva
          </Button>
        </div>
      </Section>
    </>
  );
}
