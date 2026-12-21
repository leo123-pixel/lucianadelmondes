import type { Metadata } from "next";
import { connection } from "next/server";
import { CardModelo } from "@/components/site/card-modelo";
import { WhatsAppLink } from "@/components/site/whatsapp-link";
import { Button } from "@/components/ui/button";
import { Eyebrow } from "@/components/ui/eyebrow";
import { ComoEscolher } from "@/components/vitrine/como-escolher";
import { LeadForm } from "@/components/vitrine/lead-form";
import { AVISO_INDICACAO, MODELO_COPY } from "@/content/vitrine";
import { DEFAULT_WHATSAPP_MESSAGE } from "@/content/whatsapp";
import { type CatalogModel, listActiveModels } from "@/lib/catalog/models";
import { landingModels } from "@/lib/catalog/selection";
import { UTM_KEYS } from "@/lib/leads/form";
import { metadadosDaPagina } from "@/lib/seo/metadados";
import { AGENDAR_HREF } from "@/content/agendamento";

// Lê o banco na requisição e devolve tudo no HTML: o formulário funciona sem JavaScript.
export const instant = false;

export const metadata: Metadata = metadadosDaPagina({
  caminho: "/lp/aparelhos-auditivos",
  indexar: false,
  titulo: "Aparelhos auditivos Beltone em Campo Grande | Plenitude Centro Auditivo",
  descricao:
    "Representante oficial Beltone em Campo Grande (MS). Conheça os aparelhos e deixe seu contato: a indicação depende da avaliação auditiva.",
});

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

/** Largura das landings: 1240 px de conteúdo. */
const conteudo = "mx-auto w-full max-w-[77.5rem]";

async function catalogo(): Promise<CatalogModel[]> {
  await connection();
  try {
    return await listActiveModels();
  } catch (error) {
    console.warn("landing aparelhos: catálogo indisponível", error);
    return [];
  }
}

function utmDe(query: Record<string, string | string[] | undefined>) {
  const utm: Record<string, string> = {};
  for (const key of UTM_KEYS) {
    const value = query[key];
    if (typeof value === "string" && value) utm[key] = value.slice(0, 200);
  }
  return utm;
}

/**
 * Landing de aparelhos (AP-06), para o tráfego pago. Só leva ao agendamento, à política de
 * privacidade, ao telefone e ao WhatsApp: os cartões dos modelos não são links.
 */
export default async function LandingAparelhos({ searchParams }: { searchParams: SearchParams }) {
  const [modelos, query] = await Promise.all([catalogo(), searchParams]);
  const destaques = landingModels(modelos);

  return (
    <>
      <section
        data-surface="dark"
        aria-labelledby="lp-titulo"
        className="relative overflow-hidden px-gutter pt-12 pb-section-sm md:pt-20"
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-[6rem] right-[-14rem] hidden aspect-square w-[30rem] rounded-full border border-ouro/80 lg:block"
        />
        <div className={`${conteudo} relative flex flex-col items-start gap-7`}>
          <p className="m-0 font-ui text-eyebrow tracking-[0.34em] text-(--color-eyebrow) uppercase">
            Plenitude Centro Auditivo · Campo Grande, MS
          </p>
          <h1 id="lp-titulo" className="m-0 text-h1 max-sm:text-[2.5rem] lg:text-[4.375rem]">
            Aparelhos auditivos <span className="block text-accent">Beltone</span>
          </h1>
          <p className="m-0 max-w-[40rem] text-lead text-muted">
            Somos representante oficial Beltone em Campo Grande. Você conhece os aparelhos de perto,
            e o modelo certo é escolhido a partir da sua avaliação auditiva.
          </p>
          <div className="flex w-full flex-wrap gap-3.5">
            <Button href={AGENDAR_HREF} className="w-full sm:w-auto">
              Agende sua avaliação auditiva
            </Button>
            <WhatsAppLink
              message={DEFAULT_WHATSAPP_MESSAGE}
              variant="outline"
              className="w-full sm:w-auto"
            >
              Falar no WhatsApp
            </WhatsAppLink>
          </div>
        </div>
      </section>

      {destaques.length > 0 && (
        <section
          data-surface="dark"
          aria-label="Aparelhos Beltone"
          className="bg-(--color-surface-sunken) px-gutter py-section-sm"
          data-lp-section="modelos"
        >
          <div className={`${conteudo} flex flex-col gap-9`}>
            <ul className="m-0 grid list-none grid-cols-1 gap-5 p-0 md:grid-cols-3">
              {destaques.map((m) => (
                <li key={m.slug} className="flex">
                  <CardModelo
                    slug={m.slug}
                    nome={m.name}
                    {...(m.label ? { rotulo: m.label } : {})}
                    resumo={m.summary}
                    {...(m.indicatedFor ? { indicadoPara: m.indicatedFor } : {})}
                    {...(m.photos[0] ? { foto: m.photos[0] } : {})}
                    comLink={false}
                  />
                </li>
              ))}
            </ul>
            <p className="m-0 font-ui text-[0.9375rem] leading-relaxed tracking-[0.04em]">
              {AVISO_INDICACAO} Imagens e descrições: Beltone.
            </p>
          </div>
        </section>
      )}

      <ComoEscolher />

      <section
        data-surface="dark"
        aria-labelledby="lp-lead"
        className="px-gutter py-section-sm"
        data-lp-section="lead"
      >
        <div className={`${conteudo} grid items-center gap-12 lg:grid-cols-2 lg:gap-16`}>
          <div className="flex flex-col gap-[18px]">
            <Eyebrow>{MODELO_COPY.leadEyebrow}</Eyebrow>
            <h2 id="lp-lead" className="m-0 text-h2">
              {MODELO_COPY.leadTitulo}
            </h2>
            <p className="m-0 text-body text-muted">{MODELO_COPY.leadTexto}</p>
          </div>
          <div className="rounded-card border border-ouro/25 bg-(--color-surface-raised) p-6 md:p-9">
            <LeadForm
              modelos={modelos.map((m) => ({ id: m.id, name: m.name, slug: m.slug }))}
              source="lp_aparelhos"
              pagePath="/lp/aparelhos-auditivos"
              utm={utmDe(query)}
              submitLabel="Enviar meu contato"
            />
          </div>
        </div>
      </section>

      <section
        data-surface="dark"
        aria-label="Agendar"
        className="border-t border-surface px-gutter py-section-sm text-center"
      >
        <div className={`${conteudo} flex flex-col items-center gap-7`}>
          <h2 className="m-0 text-h2">Venha conhecer os aparelhos de perto</h2>
          <Button href={AGENDAR_HREF} className="w-full sm:w-auto">
            Agende sua avaliação auditiva
          </Button>
        </div>
      </section>
    </>
  );
}
