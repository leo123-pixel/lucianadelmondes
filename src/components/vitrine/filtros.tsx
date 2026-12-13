import Link from "next/link";
import { FILTROS, type Filtro } from "@/lib/catalog/filters";
import { cx } from "@/lib/cx";

const BASE = "/aparelhos-auditivos";

const chips: { value: Filtro | null; label: string; href: string }[] = [
  { value: null, label: "Todos", href: BASE },
  ...FILTROS.map((f) => ({ value: f.value, label: f.label, href: `${BASE}?filtro=${f.value}` })),
];

/**
 * Chips da vitrine (AP-02, AC 3): links comuns, que funcionam sem JavaScript. O filtro
 * roda no servidor; o chip atual tem `aria-current`.
 */
export function Filtros({ atual }: { atual: Filtro | null }) {
  return (
    <nav aria-label="Filtrar aparelhos">
      <ul className="m-0 flex list-none flex-wrap gap-2.5 p-0">
        {chips.map((chip) => {
          const current = chip.value === atual;
          return (
            <li key={chip.label}>
              <Link
                href={chip.href}
                scroll={false}
                aria-current={current ? "page" : undefined}
                className={cx(
                  "inline-flex min-h-11 items-center rounded-pill border px-5 font-ui text-ui tracking-[0.16em] uppercase transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--color-accent-text)",
                  current
                    ? "border-ouro bg-ouro text-grafite"
                    : "border-(--color-border) text-(--color-text) hover:border-(--color-accent-text)",
                )}
              >
                {chip.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
