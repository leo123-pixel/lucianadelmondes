import type { ReactNode } from "react";
import { Section } from "@/components/ui/section";

/**
 * Chamada final das páginas de serviço (captura servico-avaliacao-auditiva): título
 * centrado, os botões e o arco ouro ao fundo.
 */
export function ServicoChamada({
  titulo,
  children,
  arco = true,
}: {
  titulo: string;
  children: ReactNode;
  /** A chamada da vitrine não tem o arco ouro (captura vitrine.png). */
  arco?: boolean;
}) {
  return (
    <Section
      surface="dark"
      aria-labelledby="servico-chamada"
      data-servico-chamada=""
      className="relative overflow-hidden bg-radial-[60%_80%_at_50%_100%] from-grafite-medio/45 to-grafite"
    >
      {/* Arco ouro da captura: decorativo. */}
      {arco && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-[40%] left-1/2 hidden aspect-square w-[38rem] translate-x-[-0%] rounded-full border border-ouro/80 md:block"
        />
      )}
      <div className="relative mx-auto flex max-w-[46rem] flex-col items-center gap-9 text-center">
        <h2 id="servico-chamada" className="m-0 text-h2">
          {titulo}
        </h2>
        <div className="flex w-full flex-wrap justify-center gap-3.5">{children}</div>
      </div>
    </Section>
  );
}
