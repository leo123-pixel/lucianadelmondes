import { connection } from "next/server";
import { Suspense } from "react";
import { CardModelo, type CardModeloProps } from "@/components/site/card-modelo";
import { SeloBeltone } from "@/components/site/selo-beltone";
import { Button } from "@/components/ui/button";
import { Eyebrow, FioDourado } from "@/components/ui/eyebrow";
import { Section } from "@/components/ui/section";
import { MODELOS_PLACEHOLDER } from "@/content/modelos-placeholder";
import { type FeaturedModelsFetcher, getFeaturedModels } from "@/lib/catalog/featured";
import { AGENDAR_HREF } from "@/content/agendamento";

/**
 * Grade de modelos: três colunas a partir de 768 px; no celular, uma fileira com rolagem
 * lateral, como na captura.
 */
function Grade({ modelos }: { modelos: CardModeloProps[] }) {
  return (
    <ul
      className="m-0 flex list-none snap-x snap-mandatory gap-4 overflow-x-auto p-0 pb-2 md:grid md:grid-cols-3 md:gap-5 md:overflow-visible md:pb-0"
      data-modelos=""
    >
      {modelos.map((modelo) => (
        <li key={modelo.slug} className="w-[16.5rem] shrink-0 snap-start md:w-auto">
          <CardModelo {...modelo} />
        </li>
      ))}
    </ul>
  );
}

/** Até 3 modelos em destaque do catálogo; sem catálogo, os placeholders (PG-02 AC6 e AC7). */
export async function ModelosLista({ fetcher }: { fetcher?: FeaturedModelsFetcher }) {
  // Lê o banco na requisição, nunca na pré-renderização do build.
  if (!fetcher) await connection();
  const modelos = await getFeaturedModels(fetcher);
  return <Grade modelos={modelos} />;
}

const TEXTO_MODELOS =
  "Do modelo quase invisível ao recarregável conectado ao celular. A indicação depende da sua avaliação auditiva.";

/** "Tecnologia Beltone": selo, modelos e os dois botões. */
export function HomeModelos() {
  return (
    <Section surface="dark" aria-labelledby="home-modelos" data-home-section="modelos">
      <div className="flex flex-col gap-10 md:gap-14">
        <div className="reveal flex flex-wrap items-end justify-between gap-8">
          <div className="flex max-w-[47.5rem] flex-col gap-[18px]">
            <Eyebrow>Representante oficial Beltone</Eyebrow>
            <h2 id="home-modelos" className="m-0 text-h2">
              Tecnologia Beltone, escolhida e ajustada para a sua rotina
            </h2>
            {/* O celular desenha o título sem o fio. */}
            <FioDourado size="longo" className="max-md:hidden" />
          </div>
          <div className="flex max-w-[26.25rem] flex-col gap-4">
            <SeloBeltone />
            <p className="m-0 text-body text-muted max-md:hidden">{TEXTO_MODELOS}</p>
          </div>
        </div>
        {/* A página sai com os placeholders; os modelos do banco chegam por streaming. */}
        <Suspense fallback={<Grade modelos={MODELOS_PLACEHOLDER} />}>
          <ModelosLista />
        </Suspense>
        {/* No celular o texto vem depois da fileira de modelos, como na captura. */}
        <p className="m-0 -mt-4 text-body text-muted md:hidden">{TEXTO_MODELOS}</p>
        <div className="flex flex-wrap gap-3.5">
          {/* O celular desenha "Ver todos os aparelhos" em contorno. */}
          <Button href="/aparelhos-auditivos" className="max-md:hidden">
            Ver todos os aparelhos
          </Button>
          <Button href="/aparelhos-auditivos" variant="outline" className="w-full md:hidden">
            Ver todos os aparelhos
          </Button>
          <Button href={AGENDAR_HREF} variant="outline" className="w-full sm:w-auto">
            <span className="sm:hidden">Agende sua avaliação</span>
            <span className="hidden sm:inline">Agende sua avaliação auditiva</span>
          </Button>
        </div>
      </div>
    </Section>
  );
}
