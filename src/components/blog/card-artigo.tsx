import Image from "next/image";
import Link from "next/link";
import { cx } from "@/lib/cx";
import type { PostResumo } from "@/lib/blog/listar";

/** Capas sem foto, com as cores das capas da Home (src/components/home/blog.tsx). */
const CAPAS = {
  branco: { surface: "light", className: "bg-raised text-accent border-b border-surface" },
  bronze: { surface: "dark", className: "bg-bronze text-off-white" },
  grafite: { surface: "dark", className: "bg-grafite text-accent" },
} as const;

const ORDEM = ["branco", "bronze", "grafite"] as const;

/**
 * Cor da capa do cartão de índice `i` na grade, como na captura: branco, bronze, grafite na
 * primeira linha e grafite, branco, bronze na segunda.
 */
function corDaCapa(i: number) {
  const n = ((((i % 3) - Math.floor(i / 3)) % 3) + 3) % 3;
  return ORDEM[n]!;
}

/** "Perda auditiva · 6 min"; sem os dois, nada. */
function meta(artigo: PostResumo) {
  const partes = [artigo.categoria?.nome, artigo.minutos ? `${artigo.minutos} min` : null].filter(
    Boolean,
  );
  return partes.length > 0 ? partes.join(" · ") : null;
}

/**
 * Cartão de artigo da grade de `/blog` (BP-02, AC 4 a 6): capa, meta, título e resumo; o
 * cartão inteiro leva ao artigo. A capa é a foto, quando há, ou a frase da capa na cor da
 * posição do cartão.
 */
export function CardArtigo({ artigo, indice }: { artigo: PostResumo; indice: number }) {
  const cor = corDaCapa(indice);
  const linhaMeta = meta(artigo);
  return (
    <Link
      href={`/blog/${artigo.slug}`}
      data-post=""
      className="group flex h-full flex-col overflow-hidden rounded-card-sm border border-surface bg-raised transition duration-500 hover:-translate-y-1.5 hover:border-(--color-accent-text) focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--color-accent-text)"
    >
      {artigo.capa ? (
        <div data-capa="foto" className="relative aspect-[16/10] overflow-hidden">
          {/* A capa vem do bucket `media` do Supabase: a URL pública já é a imagem final. */}
          <Image
            src={artigo.capa.src}
            alt={artigo.capa.alt}
            fill
            unoptimized
            sizes="(min-width: 768px) 33vw, 100vw"
            className="object-cover"
          />
        </div>
      ) : (
        <div
          data-capa={cor}
          data-surface={CAPAS[cor].surface}
          className={cx(
            "flex aspect-[16/10] items-center justify-center p-8 text-center",
            CAPAS[cor].className,
          )}
        >
          <p
            aria-hidden={artigo.tituloCapa === artigo.titulo ? true : undefined}
            className="m-0 font-display text-[1.625rem] leading-[1.2] break-words uppercase"
          >
            {artigo.tituloCapa}
          </p>
        </div>
      )}
      <div className="flex flex-col gap-3 p-7">
        {linhaMeta && (
          <p
            data-post-meta=""
            className="m-0 font-ui text-eyebrow tracking-[0.2em] text-accent uppercase"
          >
            {linhaMeta}
          </p>
        )}
        <h2 className="m-0 font-body text-[1.75rem] leading-[1.25] font-medium normal-case">
          {artigo.titulo}
        </h2>
        {artigo.resumo && (
          <p data-post-resumo="" className="m-0 text-body-sm text-muted">
            {artigo.resumo}
          </p>
        )}
      </div>
    </Link>
  );
}
