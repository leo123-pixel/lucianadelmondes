import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { WhatsAppButton } from "@/components/site/whatsapp-button";
import { WhatsAppLink } from "@/components/site/whatsapp-link";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Section } from "@/components/ui/section";
import { Ficha } from "@/components/vitrine/ficha";
import { Galeria } from "@/components/vitrine/galeria";
import { GradeModelos } from "@/components/vitrine/grade-modelos";
import { LeadForm } from "@/components/vitrine/lead-form";
import { OutrosModelos } from "@/components/vitrine/outros-modelos";
import { AVISO_INDICACAO, MODELO_COPY } from "@/content/vitrine";
import { DEFAULT_WHATSAPP_MESSAGE, modelWhatsappMessage } from "@/content/whatsapp";
import { type AppWithModels, listActiveAppsWithModels } from "@/lib/catalog/apps";
import { type CatalogModel, listActiveModels } from "@/lib/catalog/models";
import { otherModels } from "@/lib/catalog/selection";
import { UTM_KEYS } from "@/lib/leads/form";
import { getPublicSettings } from "@/lib/settings";
import { metadadosDaPagina } from "@/lib/seo/metadados";

// A página lê o banco na requisição e devolve tudo no HTML: o formulário funciona sem
// JavaScript (AP-04, AC 10) e o 404 sai com o status certo (AP-03, AC 2).
export const instant = false;

type Params = Promise<{ modelo: string }>;
type SearchParams = Promise<Record<string, string | string[] | undefined>>;

async function catalogo(): Promise<CatalogModel[] | null> {
  await connection();
  try {
    return await listActiveModels();
  } catch (error) {
    console.warn("modelo: catálogo indisponível", error);
    return null;
  }
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { modelo: slug } = await params;
  const modelos = await catalogo();
  const modelo = modelos?.find((m) => m.slug === slug);
  if (!modelo) return { title: "Aparelhos auditivos Beltone | Plenitude Centro Auditivo" };
  return metadadosDaPagina({
    caminho: `/aparelhos-auditivos/${modelo.slug}`,
    titulo: modelo.seoTitle ?? `${modelo.name} em Campo Grande | Plenitude Centro Auditivo`,
    descricao:
      modelo.seoDescription ??
      `${modelo.summary} Conheça o ${modelo.name} na Plenitude Centro Auditivo, representante oficial Beltone.`,
  });
}

/** Apps compatíveis com o modelo (`model_apps`), para a linha "Apps" da ficha. */
async function appsDoModelo(slug: string): Promise<string[]> {
  let apps: AppWithModels[] = [];
  try {
    apps = await listActiveAppsWithModels();
  } catch (error) {
    console.warn("modelo: apps indisponíveis", error);
  }
  return apps
    .filter((app) => app.kind === "app" && app.models.some((m) => m.slug === slug))
    .map((app) => app.name);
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
 * Banco fora do ar: o mesmo estado da vitrine, com as saídas de avaliação e WhatsApp, e o
 * WhatsApp flutuante com a mensagem padrão (o do layout some nos caminhos de modelo).
 */
function Indisponivel({ phone }: { phone: string }) {
  return (
    <>
      <Section surface="dark" aria-labelledby="modelo-titulo">
        <div className="flex flex-col gap-8">
          <h1 id="modelo-titulo" className="m-0 text-h2">
            Aparelhos auditivos Beltone
          </h1>
          <GradeModelos indisponivel />
        </div>
      </Section>
      <WhatsAppButton phone={phone} message={DEFAULT_WHATSAPP_MESSAGE} />
    </>
  );
}

function Hero({ modelo, mensagem }: { modelo: CatalogModel; mensagem: string }) {
  return (
    <Section
      surface="dark"
      spacing="none"
      aria-labelledby="modelo-titulo"
      className="relative overflow-hidden pt-10 pb-section-sm md:pb-15"
    >
      <div className="flex flex-col gap-6">
        <Breadcrumb
          levels={[
            { label: "Início", href: "/" },
            { label: "Aparelhos auditivos", href: "/aparelhos-auditivos" },
            { label: modelo.name, href: `/aparelhos-auditivos/${modelo.slug}` },
          ]}
        />
        <div className="relative grid items-start gap-10 lg:grid-cols-2 lg:gap-16">
          {/* Arco ouro da captura, entre a galeria e o texto: decorativo. */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-[42%] left-[25%] z-20 aspect-square w-[32rem] rounded-full border border-ouro/70 max-lg:hidden"
          />
          <div className="lg:-ml-7">
            <Galeria nome={modelo.name} fotos={modelo.photos} />
          </div>
          <div className="relative z-10 flex flex-col items-start gap-6 lg:pt-10">
            {modelo.label && (
              <span className="rounded-full bg-ouro px-4 py-1.5 font-ui text-eyebrow tracking-[0.24em] text-grafite uppercase">
                {modelo.label}
              </span>
            )}
            <h1
              id="modelo-titulo"
              className="m-0 text-[clamp(2.5rem,4.6vw,4.125rem)] leading-[1.08]"
            >
              {modelo.name}
            </h1>
            <p className="m-0 text-lead text-muted">{modelo.description ?? modelo.summary}</p>
            {modelo.features.length > 0 && (
              <ul className="m-0 flex list-none flex-col gap-2 p-0" data-recursos="">
                {modelo.features.map((recurso) => (
                  <li key={recurso} className="flex gap-4 text-body">
                    <span aria-hidden="true" className="mt-[0.8em] h-px w-5 shrink-0 bg-ouro" />
                    {recurso}
                  </li>
                ))}
              </ul>
            )}
            {modelo.colors.length > 0 ? (
              <p
                className="m-0 font-ui text-[0.9375rem] tracking-[0.04em] text-muted"
                data-cores=""
              >
                Cores: {modelo.colors.join(", ")}
              </p>
            ) : (
              // Sem as cores na ficha: as amostras da captura ficam vazias, com o marcador.
              <div className="flex items-center gap-3" data-cores="">
                {[0, 1, 2].map((i) => (
                  <span
                    key={i}
                    aria-hidden="true"
                    className="size-7 rounded-full border border-dashed border-cinza-nevoa/60"
                  />
                ))}
                <span className="font-ui text-[0.9375rem] tracking-[0.04em] text-muted">
                  {MODELO_COPY.coresMarcador}
                </span>
              </div>
            )}
            <p
              className="m-0 rounded-card-sm border border-ouro/40 bg-ouro/10 px-5 py-4 text-body"
              data-aviso-indicacao=""
            >
              {AVISO_INDICACAO}
            </p>
            <div className="flex w-full flex-col items-start gap-3.5">
              <Button
                href={`/agendar?tipo=avaliacao-auditiva&modelo=${encodeURIComponent(modelo.slug)}`}
                className="w-full sm:w-auto"
              >
                Agende sua avaliação auditiva
              </Button>
              <WhatsAppLink
                message={mensagem}
                variant="outline"
                className="w-full sm:w-auto"
                data-voz-visitante=""
              >
                Quero conhecer este aparelho
              </WhatsAppLink>
            </div>
          </div>
        </div>
      </div>
    </Section>
  );
}

function ParaQuem({ modelo, apps }: { modelo: CatalogModel; apps: string[] }) {
  return (
    <Section surface="light" aria-labelledby="modelo-indicado" data-modelo-section="indicado">
      <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
        <div className="flex flex-col gap-[18px]">
          <Eyebrow>{MODELO_COPY.indicadoEyebrow}</Eyebrow>
          <h2 id="modelo-indicado" className="m-0 text-h2 text-accent">
            {modelo.indicatedFor ?? MODELO_COPY.indicadoMarcador}
          </h2>
          {/* O texto educativo de cada modelo ainda vem da fonoaudióloga (captura modelo.png). */}
          <p className="m-0 text-body text-muted">{MODELO_COPY.textoMarcador}</p>
        </div>
        <Ficha modelo={modelo} apps={apps} />
      </div>
    </Section>
  );
}

function Contato({
  modelo,
  modelos,
  utm,
}: {
  modelo: CatalogModel;
  modelos: CatalogModel[];
  utm: Record<string, string>;
}) {
  return (
    <Section surface="dark" aria-labelledby="modelo-lead" data-modelo-section="lead">
      <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
        <div className="flex flex-col gap-[18px]">
          <Eyebrow>{MODELO_COPY.leadEyebrow}</Eyebrow>
          <h2 id="modelo-lead" className="m-0 text-h2">
            {MODELO_COPY.leadTitulo}
          </h2>
          <p className="m-0 text-body text-muted">{MODELO_COPY.leadTexto}</p>
        </div>
        <div className="rounded-card border border-ouro/25 bg-(--color-surface-raised) p-6 md:p-9">
          <LeadForm
            modelos={modelos.map((m) => ({ id: m.id, name: m.name, slug: m.slug }))}
            modeloId={modelo.id}
            source="vitrine_modelo"
            pagePath={`/aparelhos-auditivos/${modelo.slug}`}
            utm={utm}
          />
        </div>
      </div>
    </Section>
  );
}

/** Página do modelo (AP-03, AP-04), na ordem da captura `modelo.png`. */
export default async function Modelo({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: SearchParams;
}) {
  const [{ modelo: slug }, query, modelos] = await Promise.all([params, searchParams, catalogo()]);
  if (!modelos) return <Indisponivel phone={(await getPublicSettings()).whatsapp} />;

  const modelo = modelos.find((m) => m.slug === slug);
  if (!modelo) notFound();

  const [apps, settings] = await Promise.all([appsDoModelo(slug), getPublicSettings()]);
  const mensagem = modelWhatsappMessage(modelo.name);

  return (
    <>
      <Hero modelo={modelo} mensagem={mensagem} />
      <ParaQuem modelo={modelo} apps={apps} />
      <Contato modelo={modelo} modelos={modelos} utm={utmDe(query)} />
      <OutrosModelos modelos={otherModels(modelos, slug)} />
      <WhatsAppButton phone={settings.whatsapp} message={mensagem} />
    </>
  );
}
