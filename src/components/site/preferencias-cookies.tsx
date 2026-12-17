"use client";

import { abrirPreferencias } from "@/lib/consent/consentimento";
import { cx } from "@/lib/cx";

/**
 * "Preferências de cookies" no rodapé do site e das landings (CK-01, AC 6): reabre o aviso
 * de cookies em "Escolher", com as caixas da escolha guardada.
 */
export function PreferenciasCookies({ className }: { className?: string }) {
  return (
    <button
      type="button"
      onClick={() => abrirPreferencias()}
      className={cx(
        "cursor-pointer bg-transparent p-0 font-[inherit] tracking-[inherit]",
        className,
      )}
      data-preferencias-cookies=""
    >
      Preferências de cookies
    </button>
  );
}
