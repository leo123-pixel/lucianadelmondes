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
  className?: string;
};

const tones: Record<CardTone, string> = {
  // Cartão branco-gelo da seção clara (serviços).
  light: "rounded-card-sm border border-surface bg-raised px-8 py-9",
  // Cartão da seção escura.
  dark: "rounded-card border border-surface bg-raised p-10",
  // Destaque: degradê grafite e borda ouro.
  featured:
    "rounded-card border border-ouro/40 bg-linear-160 from-(--color-surface-featured) to-grafite to-70% p-11",
};

/**
 * Cartão da marca. O tom define a própria superfície: `text-accent` dentro dele
 * fica bronze no cartão claro e ouro nos escuros.
 */
export function Card({ tone, children, href, as: Tag = "div", className }: CardProps) {
  const classes = cx(
    "flex flex-col gap-[18px] transition duration-500 ease-[cubic-bezier(.2,.7,.2,1)]",
    tones[tone],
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
