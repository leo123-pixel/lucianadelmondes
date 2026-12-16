import Link from "next/link";
import { Fragment } from "react";
import { cx } from "@/lib/cx";

export type BreadcrumbLevel = { label: string; href: string };

/**
 * Trilha de navegação (PG-04 AC2): cada nível anterior é um link; o último é a página
 * atual, com `aria-current="page"`. Com `currentLast={false}` a página atual fica fora da
 * trilha e todos os níveis são links, como no artigo do blog ("Blog / <categoria>").
 */
export function Breadcrumb({
  levels,
  currentLast = true,
  className,
}: {
  levels: BreadcrumbLevel[];
  currentLast?: boolean;
  className?: string;
}) {
  return (
    <nav aria-label="Você está em" className={className}>
      <ol className="m-0 flex list-none flex-wrap items-center gap-x-2 p-0 font-ui text-eyebrow tracking-[0.2em] text-muted uppercase">
        {levels.map((level, index) => {
          const last = index === levels.length - 1;
          return (
            <Fragment key={level.href}>
              <li>
                {last && currentLast ? (
                  <span aria-current="page">{level.label}</span>
                ) : (
                  <Link
                    href={level.href}
                    className={cx(
                      "inline-flex min-h-11 min-w-11 items-center justify-center transition-colors hover:text-accent",
                      "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-accent-text)",
                    )}
                  >
                    {level.label}
                  </Link>
                )}
              </li>
              {!last && (
                <li aria-hidden="true" className="text-accent">
                  /
                </li>
              )}
            </Fragment>
          );
        })}
      </ol>
    </nav>
  );
}
