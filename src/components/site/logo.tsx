import Link from "next/link";
import { cx } from "@/lib/cx";

/**
 * Logotipo textual provisório (AD-019). Troque pelo arquivo oficial em public/brand/
 * quando ele chegar (C-09), mantendo o link e o nome acessível.
 */
export function Logo({ className, link = true }: { className?: string; link?: boolean }) {
  // Nas landings a logo não leva a outra página (PG-11 AC3).
  if (!link) {
    return (
      <span
        className={cx("inline-flex min-h-11 flex-col justify-center leading-none", className)}
        data-logo=""
      >
        <span className="font-display text-[1.375rem] tracking-[0.08em] text-accent uppercase">
          Plenitude
        </span>{" "}
        <span className="mt-1.5 font-ui text-[0.625rem] tracking-[0.42em] text-muted uppercase">
          Centro Auditivo
        </span>
      </span>
    );
  }
  return (
    <Link
      href="/"
      className={cx(
        "inline-flex min-h-11 flex-col justify-center leading-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--color-accent-text)",
        className,
      )}
      data-logo=""
    >
      <span className="font-display text-[1.375rem] tracking-[0.08em] text-accent uppercase">
        Plenitude
      </span>
      {/* O nome acessível vem do texto visível (axe: label-content-name-mismatch). */}{" "}
      <span className="mt-1.5 font-ui text-[0.625rem] tracking-[0.42em] text-muted uppercase">
        Centro Auditivo
      </span>
      <span className="sr-only">, início</span>
    </Link>
  );
}
