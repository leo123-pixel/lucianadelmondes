import { Breadcrumb } from "@/components/ui/breadcrumb";
import type { Artigo } from "@/lib/blog/artigo";
import { dataPorExtenso } from "@/lib/blog/leitura";

export type CabecalhoArtigoProps = {
  artigo: Pick<Artigo, "titulo" | "resumo" | "categoria" | "autora" | "publicadoEm" | "minutos">;
};

/**
 * Topo da página do artigo, como a captura (BP-04, AC 3 e 4): trilha "Blog / <categoria>",
 * título, resumo e a autoria (foto, nome com "Fonoaudióloga", data e minutos). O número do
 * CRFa é flag desligada (AD-006) e não aparece. O fundo inferior fica livre para o cartão do
 * texto subir sobre ele.
 */
export function CabecalhoArtigo({ artigo }: CabecalhoArtigoProps) {
  const trilha = [{ label: "Blog", href: "/blog" }];
  if (artigo.categoria) {
    trilha.push({
      label: artigo.categoria.nome,
      href: `/blog?categoria=${encodeURIComponent(artigo.categoria.slug)}`,
    });
  }

  return (
    <header data-surface="dark" className="px-gutter pt-12 pb-24 md:pt-24 md:pb-[7.5rem]">
      <div className="mx-auto flex max-w-[53.75rem] flex-col gap-6">
        <Breadcrumb levels={trilha} currentLast={false} />
        <h1 className="m-0 text-[clamp(2.25rem,4.5vw,4rem)] leading-[1.12]">{artigo.titulo}</h1>
        {artigo.resumo && (
          <p data-artigo-resumo="" className="m-0 text-lead text-muted italic">
            {artigo.resumo}
          </p>
        )}
        <div
          data-artigo-autoria=""
          className="flex items-center gap-4 border-t border-surface pt-5 font-ui text-[0.9375rem] leading-[1.5]"
        >
          {/* Foto da Luciana, ainda não feita: o marcador do ensaio. */}
          <div
            aria-hidden="true"
            data-foto-autora=""
            className="flex size-14 shrink-0 items-center justify-center overflow-hidden border border-cinza-nevoa/40 bg-grafite-medio p-1 text-center text-[0.5625rem] leading-[1.1] tracking-[0.06em] text-cinza-nevoa uppercase"
          >
            [Foto Luciana Delmondes]
          </div>
          <div className="flex flex-col">
            <p className="m-0">
              {artigo.autora} <span className="text-muted">· Fonoaudióloga</span>
            </p>
            <p className="m-0 text-muted">
              <time dateTime={artigo.publicadoEm}>{dataPorExtenso(artigo.publicadoEm)}</time> ·{" "}
              {artigo.minutos} min de leitura
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}
