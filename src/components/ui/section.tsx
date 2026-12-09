import type { HTMLAttributes, ReactNode } from "react";
import { cx } from "@/lib/cx";

export type Surface = "dark" | "light";

type SectionProps = {
  surface: Surface;
  children: ReactNode;
  /** `default` segue o respiro da Home (130 px); `compact`, faixas e blocos curtos. */
  spacing?: "default" | "compact" | "none";
  /** Conteúdo dentro do container de 1320 px. Desligue para faixas de largura total. */
  contained?: boolean;
  className?: string;
} & Omit<HTMLAttributes<HTMLElement>, "children" | "className">;

const spacings = {
  default: "py-section-sm md:py-section",
  compact: "py-section-sm",
  none: "",
};

/**
 * Bloco de página com fundo da marca. `data-surface` liga os tokens semânticos:
 * `text-accent` vira ouro no escuro e bronze no claro.
 */
export function Section({
  surface,
  children,
  spacing = "default",
  contained = true,
  className,
  ...rest
}: SectionProps) {
  return (
    <section
      data-surface={surface}
      className={cx(spacings[spacing], contained && "px-gutter", className)}
      {...rest}
    >
      {/* Como na captura: 1320 px de conteúdo, com a margem lateral por fora. */}
      {contained ? <div className="mx-auto max-w-site">{children}</div> : children}
    </section>
  );
}
