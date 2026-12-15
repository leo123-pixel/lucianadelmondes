import Link from "next/link";
import { cx } from "@/lib/cx";

type PaginacaoBlogProps = {
  pagina: number;
  paginas: number;
  /** Slug da categoria atual e busca atual, mantidas em cada link. */
  categoria: string | null;
  q: string | null;
};

function hrefDe(n: number, categoria: string | null, q: string | null) {
  const params = new URLSearchParams();
  if (categoria) params.set("categoria", categoria);
  if (q) params.set("q", q);
  params.set("pagina", String(n));
  return `/blog?${params.toString()}`;
}

/**
 * Páginas da grade do blog (BP-02, AC 10 e 16): um link por página, que funciona sem
 * JavaScript, com a categoria e a busca; a atual com `aria-current`. Com uma página, nada.
 */
export function PaginacaoBlog({ pagina, paginas, categoria, q }: PaginacaoBlogProps) {
  if (paginas <= 1) return null;
  const numeros = Array.from({ length: paginas }, (_, i) => i + 1);
  return (
    <nav aria-label="Páginas">
      <ul className="m-0 flex list-none flex-wrap justify-center gap-2.5 p-0">
        {numeros.map((n) => {
          const atual = n === pagina;
          return (
            <li key={n}>
              <Link
                href={hrefDe(n, categoria, q)}
                aria-current={atual ? "page" : undefined}
                className={cx(
                  "inline-flex size-12 items-center justify-center rounded-full border font-ui text-[1rem] transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--color-accent-text)",
                  atual
                    ? "border-grafite bg-grafite text-off-white"
                    : "border-(--color-border) text-(--color-text) hover:border-(--color-accent-text)",
                )}
              >
                {n}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
