import type { Metadata } from "next";
import { connection } from "next/server";
import { ServicoChamada } from "@/components/servicos/servico-chamada";
import { SeloBeltone } from "@/components/site/selo-beltone";
import { WhatsAppLink } from "@/components/site/whatsapp-link";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { FioDourado } from "@/components/ui/eyebrow";
import { Section } from "@/components/ui/section";
import { AppsResumo, type AppResumo } from "@/components/vitrine/apps-resumo";
import { ComoEscolher } from "@/components/vitrine/como-escolher";
import { Filtros } from "@/components/vitrine/filtros";
import { GradeModelos } from "@/components/vitrine/grade-modelos";
import { AVISO_INDICACAO } from "@/content/vitrine";
import { DEFAULT_WHATSAPP_MESSAGE } from "@/content/whatsapp";
import { listActiveAppsWithModels } from "@/lib/catalog/apps";
import { applyFiltro, parseFiltro } from "@/lib/catalog/filters";
import { type CatalogModel, listActiveModels } from "@/lib/catalog/models";
import { metadadosDaPagina } from "@/lib/seo/metadados";
import { AGENDAR_HREF } from "@/content/agendamento";

export const instant = false;

export const metadata: Metadata = metadadosDaPagina({
  caminho: "/aparelhos-auditivos",
  titulo: "Aparelhos auditivos Beltone em Campo Grande | Plenitude Centro Auditivo",
  descricao:
    "Conheça a linha Beltone na Plenitude Centro Auditivo, representante oficial em Campo Grande (MS). A indicação depende da avaliação auditiva.",
});

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function Hero() {
  return (
    <Section
      surface="dark"
      spacing="none"
      aria-labelledby="vitrine-titulo"
      className="relative overflow-hidden bg-grafite pt-10 pb-section-sm md:pt-16 md:pb-15"
    >
      <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_32.5rem] lg:gap-0">
        <div className="relative z-10 flex flex-col items-start gap-7 lg:-mr-24">
          <Breadcrumb
            levels={[
              { label: "Início", href: "/" },
              { label: "Aparelhos auditivos", href: "/aparelhos-auditivos" },
            ]}
          />
          <h1 id="vitrine-titulo" className="m-0 text-h1 max-sm:text-[2.5rem]">
            <span className="lg:whitespace-nowrap">Aparelhos auditivos</span> Beltone
          </h1>
          <FioDourado size="longo" className="w-[16rem]" />
          <p className="m-0 max-w-[42rem] text-lead text-muted">
            Somos <em className="text-accent">representante oficial Beltone</em> em Campo Grande.
            Conheça a linha e venha experimentar: o modelo certo é escolhido a partir da sua
            avaliação auditiva.
          </p>
          <div className="flex w-full flex-wrap items-center gap-3.5">
            <Button href={AGENDAR_HREF} className="w-full sm:w-auto">
              <span className="sm:hidden">Agende sua avaliação</span>
              <span className="hidden sm:inline">Agende sua avaliação auditiva</span>
            </Button>
            <WhatsAppLink
              message={DEFAULT_WHATSAPP_MESSAGE}
              variant="outline"
              className="w-full sm:w-auto"
            >
              Falar no WhatsApp
            </WhatsAppLink>
            <SeloBeltone empilhado className="self-center" />
          </div>
        </div>
        {/* Quadro da foto da captura, com o arco ouro: decorativo até a arte oficial. */}
        <div
          aria-hidden="true"
          data-vitrine-foto=""
          className="relative aspect-square w-full border border-ouro/25 max-lg:hidden"
        >
          <span className="pointer-events-none absolute top-1/2 left-1/2 aspect-square w-full rounded-full border border-ouro/80" />
        </div>
      </div>
    </Section>
  );
}

/** Grade com o filtro do endereço, lida na requisição (AP-02, AC 2 a 5 e 8). */
async function Catalogo({ searchParams }: { searchParams: SearchParams }) {
  await connection();
  const filtro = parseFiltro((await searchParams).filtro);
  let modelos: CatalogModel[] | null = null;
  try {
    modelos = await listActiveModels();
  } catch (error) {
    console.warn("vitrine: catálogo indisponível", error);
  }
  const grade = modelos ? (
    <GradeModelos modelos={applyFiltro(modelos, filtro)} totalAtivos={modelos.length} />
  ) : (
    <GradeModelos indisponivel />
  );
  return (
    <>
      <Filtros atual={filtro} />
      {grade}
    </>
  );
}

/** Os três primeiros itens de apps e acessórios, como a captura; sem banco, nenhum. */
async function Apps() {
  await connection();
  let itens: AppResumo[] = [];
  try {
    itens = (await listActiveAppsWithModels()).slice(0, 3);
  } catch (error) {
    console.warn("vitrine: apps indisponíveis", error);
  }
  return <AppsResumo itens={itens} />;
}

/** Vitrine Beltone (AP-02), na ordem da captura `vitrine.png`. */
export default async function Vitrine({ searchParams }: { searchParams: SearchParams }) {
  // Sem buraco de Suspense: a grade filtrada sai no HTML da requisição e o filtro
  // funciona sem JavaScript (AP-02, AC 8). A rota bloqueia até o render terminar.
  const [catalogo, apps] = await Promise.all([Catalogo({ searchParams }), Apps()]);
  return (
    <>
      <Hero />
      <Section
        surface="dark"
        aria-label="Modelos Beltone"
        data-vitrine-section="modelos"
        className="bg-(--color-surface-sunken)"
      >
        <div className="flex flex-col gap-9">
          {catalogo}
          <p
            className="m-0 font-ui text-[0.9375rem] leading-relaxed tracking-[0.04em]"
            data-aviso-indicacao=""
          >
            {AVISO_INDICACAO} Imagens e descrições: Beltone. [Confirmar com o distribuidor os
            modelos disponíveis na clínica.]
          </p>
        </div>
      </Section>
      {apps}
      <ComoEscolher />
      <ServicoChamada titulo="Venha conhecer os aparelhos de perto" arco={false}>
        <Button href={AGENDAR_HREF} className="w-full sm:w-auto">
          Agende sua avaliação auditiva
        </Button>
      </ServicoChamada>
    </>
  );
}
