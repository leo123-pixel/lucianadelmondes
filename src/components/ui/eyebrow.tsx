import type { ReactNode } from "react";
import { cx } from "@/lib/cx";

type FioDouradoProps = {
  /** `curto` (56 px) entra antes de um eyebrow; `longo` (220 px) separa blocos. */
  size?: "curto" | "longo";
  className?: string;
};

/** Linha fina na cor de destaque da superfície. Decorativa. */
export function FioDourado({ size = "curto", className }: FioDouradoProps) {
  return (
    <span
      aria-hidden="true"
      data-fio-dourado=""
      className={cx(
        "inline-block h-px shrink-0",
        size === "curto"
          ? "w-14 bg-linear-to-r from-transparent to-(--color-accent-text)"
          : "w-[220px] max-w-full bg-linear-to-r from-(--color-accent-text) to-transparent",
        className,
      )}
    />
  );
}

type EyebrowProps = {
  children: ReactNode;
  /** Fio curto antes do texto, como no topo da Home. */
  fio?: boolean;
  className?: string;
};

/** Rótulo curto acima de um título: Jost, caixa alta, espaçado. */
export function Eyebrow({ children, fio = false, className }: EyebrowProps) {
  return (
    <p
      className={cx(
        "flex items-center gap-4 font-ui text-eyebrow tracking-[0.34em] text-(--color-eyebrow) uppercase",
        className,
      )}
    >
      {fio ? <FioDourado /> : null}
      <span>{children}</span>
    </p>
  );
}
