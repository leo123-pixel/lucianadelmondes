import { Button } from "@/components/ui/button";
import { Destaque } from "@/components/ui/destaque";
import type { PostResumo } from "@/lib/blog/listar";

/** "Perda auditiva · 5 min de leitura"; sem os dois, nada. */
function meta(artigo: PostResumo) {
  const partes = [
    artigo.categoria?.nome,
    artigo.minutos ? `${artigo.minutos} min de leitura` : null,
  ].filter(Boolean);
  return partes.length > 0 ? partes.join(" · ") : null;
}

/** Linhas de nível do audiograma, no viewBox 460 × 260. */
const NIVEIS = [1, 65, 130, 195, 259];

/**
 * Arte do audiograma da captura: linhas de nível e a curva em ouro, sem rótulos.
 * SPEC_DEVIATION: não usa o componente `Audiograma` (src/components/site/audiograma.tsx).
 * Reason: aquele é uma figura num cartão claro, com eixos, legenda e texto; a captura do blog
 * desenha só as linhas e a curva sobre o grafite, e a arte aqui é decorativa.
 */
function ArteAudiograma() {
  return (
    <svg viewBox="0 0 460 260" aria-hidden="true" className="h-auto w-full max-w-[29rem]">
      <g stroke="var(--color-ouro)" strokeOpacity=".3" strokeWidth="1">
        {NIVEIS.map((y) => (
          <line key={y} x1="0" y1={y} x2="460" y2={y} />
        ))}
      </g>
      <path
        className="desenha-curva"
        pathLength={1}
        d="M0 40 C 90 40, 150 50, 200 90 S 300 190, 360 205 S 430 218, 460 220"
        fill="none"
        stroke="var(--color-ouro)"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Cartão "Destaque" de `/blog` (BP-02, AC 2): o artigo publicado mais recente, na página 1
 * sem filtro nem busca. No celular a arte fica sobre o texto.
 */
export function DestaqueArtigo({ artigo }: { artigo: PostResumo }) {
  const linhaMeta = meta(artigo);
  return (
    <article
      data-surface="dark"
      data-destaque-artigo=""
      className="grid overflow-hidden rounded-[2rem] bg-grafite md:grid-cols-2"
    >
      <div
        data-destaque-arte=""
        className="relative flex min-h-[15rem] items-center justify-center bg-radial-[120%_120%_at_30%_10%] from-grafite-medio to-grafite px-8 pt-20 pb-10 md:min-h-[26.25rem] md:px-[6.25rem] md:pt-20 md:pb-20"
      >
        <Destaque className="absolute top-7 left-7">Destaque</Destaque>
        <ArteAudiograma />
      </div>
      <div className="flex flex-col justify-center gap-5 px-7 pt-8 pb-10 md:px-14 md:py-16">
        {linhaMeta && (
          <p
            data-post-meta=""
            className="m-0 font-ui text-eyebrow tracking-[0.2em] text-muted uppercase"
          >
            {linhaMeta}
          </p>
        )}
        <h2 className="m-0 text-[clamp(1.75rem,3vw,2.625rem)] leading-[1.15]">{artigo.titulo}</h2>
        {artigo.resumo && (
          <p data-post-resumo="" className="m-0 text-body text-muted">
            {artigo.resumo}
          </p>
        )}
        <Button href={`/blog/${artigo.slug}`} variant="link" className="self-start">
          Ler artigo
        </Button>
      </div>
    </article>
  );
}
