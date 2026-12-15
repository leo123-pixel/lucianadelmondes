import Link from "next/link";
import { cx } from "@/lib/cx";
import type { Categoria } from "@/lib/blog/repository";

type ChipsCategoriasProps = {
  /** As categorias em `sort_order`. */
  categorias: Categoria[];
  atual: Categoria | null;
  /** Busca atual, mantida em cada chip. */
  q: string | null;
};

/** Endereço da listagem com a categoria e a busca; sem `pagina`, volta para a 1. */
function hrefDe(categoria: string | null, q: string | null) {
  const params = new URLSearchParams();
  if (categoria) params.set("categoria", categoria);
  if (q) params.set("q", q);
  const query = params.toString();
  return query ? `/blog?${query}` : "/blog";
}

/**
 * Chips de categoria do blog (BP-02, AC 7 a 9 e 16): "Todos" e uma pílula por categoria,
 * links comuns que funcionam sem JavaScript. O chip atual tem `aria-current`.
 */
export function ChipsCategorias({ categorias, atual, q }: ChipsCategoriasProps) {
  const chips = [
    { chave: "todos", label: "Todos", href: hrefDe(null, q), current: atual === null },
    ...categorias.map((c) => ({
      chave: c.slug,
      label: c.nome,
      href: hrefDe(c.slug, q),
      current: atual?.slug === c.slug,
    })),
  ];
  return (
    <nav aria-label="Filtrar artigos">
      <ul className="m-0 flex list-none flex-wrap gap-2.5 p-0">
        {chips.map((chip) => (
          <li key={chip.chave}>
            <Link
              href={chip.href}
              scroll={false}
              aria-current={chip.current ? "page" : undefined}
              className={cx(
                "inline-flex min-h-11 items-center rounded-pill border px-[18px] font-ui text-[0.875rem] tracking-[0.08em] transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--color-accent-text)",
                chip.current
                  ? "border-grafite bg-grafite text-off-white"
                  : "border-(--color-border) text-(--color-text) hover:border-(--color-accent-text)",
              )}
            >
              {chip.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
