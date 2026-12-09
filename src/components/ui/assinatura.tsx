import type { ReactNode } from "react";
import { cx } from "@/lib/cx";

type AssinaturaProps = {
  children: ReactNode;
  className?: string;
};

/**
 * Assinatura manuscrita em Italianno. Regra do Manual: no máximo uma por página
 * (o e2e conta os elementos com data-assinatura).
 */
export function Assinatura({ children, className }: AssinaturaProps) {
  return (
    <p data-assinatura="" className={cx("font-script text-assinatura text-accent", className)}>
      {children}
    </p>
  );
}
