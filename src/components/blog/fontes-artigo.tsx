import type { Fonte } from "@/lib/blog/fontes";

/**
 * Bloco "Fontes" no fim do texto, como a captura (BP-04, AC 8): cada fonte é um item; a que
 * tem endereço vira link na mesma aba. Sem fontes, o bloco não aparece.
 */
export function FontesArtigo({ fontes }: { fontes: Fonte[] }) {
  if (fontes.length === 0) return null;
  return (
    <section
      data-fontes-artigo=""
      aria-labelledby="fontes-artigo-titulo"
      className="flex flex-col gap-3 border-t border-surface pt-8"
    >
      <h2
        id="fontes-artigo-titulo"
        className="m-0 font-ui text-eyebrow tracking-[0.2em] text-accent uppercase"
      >
        Fontes
      </h2>
      <ul className="m-0 flex list-none flex-col gap-2 p-0 font-ui text-[1.125rem] leading-[1.5] text-muted">
        {fontes.map((fonte, i) => (
          <li key={i}>
            {fonte.url ? (
              <a
                href={fonte.url}
                className="inline-flex min-h-11 items-center text-accent underline underline-offset-4 hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-accent-text)"
              >
                {fonte.texto}
              </a>
            ) : (
              fonte.texto
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
