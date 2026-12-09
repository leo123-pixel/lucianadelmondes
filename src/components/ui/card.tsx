import Link from "next/link";
import type { ReactNode } from "react";
import { cx } from "@/lib/cx";

export type CardTone = "light" | "dark" | "featured";

type CardProps = {
  tone: CardTone;
  children: ReactNode;
  /** Com `href`, o cartão inteiro é um link. */
  href?: string;
  as?: "div" | "article" | "li" | "figure";
  /** Sem padding nem espaçamento: o conteúdo (imagem de borda a borda) cuida disso. */
  flush?: boolean;
  /** Borda ouro discreta no lugar da borda da superfície (cartões de modelo). */
  goldBorder?: boolean;
  className?: string;
};

const tones: Record<CardTone, string> = {
  // Cartão branco-gelo da seção clara (serviços).
  light: "rounded-card-sm border bg-raised",
  // Cartão da seção escura.
  dark: "rounded-card border bg-raised",
  // Destaque: degradê grafite e borda ouro.
  featured: "rounded-card border bg-linear-160 from-(--color-surface-featured) to-grafite to-70%",
};

const borders: Record<CardTone, string> = {
  light: "border-surface",
  dark: "border-surface",
  featured: "border-ouro/40",
};

const paddings: Record<CardTone, string> = {
  light: "px-8 py-9",
  dark: "p-10",
  featured: "p-11",
};

/**
 * Cartão da marca. O tom define a própria superfície: `text-accent` dentro dele
 * fica bronze no cartão claro e ouro nos escuros.
 */
export function Card({
  tone,
  children,
  href,
  as: Tag = "div",
  flush,
  goldBorder,
  className,
}: CardProps) {
  const classes = cx(
    "flex flex-col transition duration-500 ease-[cubic-bezier(.2,.7,.2,1)]",
    tones[tone],
    goldBorder ? "border-ouro/25" : borders[tone],
    flush ? "overflow-hidden" : cx("gap-[18px]", paddings[tone]),
    href &&
      "group hover:-translate-y-1.5 hover:border-ouro/75 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--color-accent-text)",
    className,
  );
  const surface = tone === "light" ? "light" : "dark";

  if (href) {
    return (
      <Link href={href} className={classes} data-tone={tone} data-surface={surface}>
        {children}
      </Link>
    );
  }
  return (
    <Tag className={classes} data-tone={tone} data-surface={surface}>
      {children}
    </Tag>
  );
}
