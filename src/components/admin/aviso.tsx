import type { ReactNode } from "react";
import { cx } from "@/lib/cx";

/** Resultado de uma ação do painel: anunciado ao leitor de tela, com a barra da marca. */
export function Aviso({ erro = false, children }: { erro?: boolean; children: ReactNode }) {
  return (
    <div
      role={erro ? "alert" : "status"}
      data-aviso={erro ? "erro" : "sucesso"}
      className={cx(
        "rounded-[14px] border-l-4 bg-(--color-surface-raised) px-5 py-4 font-ui text-[1.125rem] leading-relaxed text-(--color-text)",
        erro ? "border-(--color-accent-text)" : "border-ouro",
      )}
    >
      {children}
    </div>
  );
}
