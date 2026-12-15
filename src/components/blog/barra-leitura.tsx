"use client";

import { useSyncExternalStore } from "react";
import { ID_TEXTO_ARTIGO } from "./corpo-artigo";

/**
 * Quanto do texto já passou, de 0 a 1 (BP-04, AC 9): 0 enquanto o topo do texto não chega
 * ao topo da janela; 1 quando o fim do texto chega ao pé da janela; linear entre os dois.
 */
export function progressoDeLeitura(
  rect: { top: number; height: number },
  alturaJanela: number,
): number {
  const percurso = Math.max(rect.height - alturaJanela, 1);
  return Math.min(1, Math.max(0, -rect.top / percurso));
}

const MOVIMENTO_REDUZIDO = "(prefers-reduced-motion: reduce)";

function assinarRolagem(avisar: () => void) {
  window.addEventListener("scroll", avisar, { passive: true });
  window.addEventListener("resize", avisar);
  return () => {
    window.removeEventListener("scroll", avisar);
    window.removeEventListener("resize", avisar);
  };
}

function assinarMovimento(avisar: () => void) {
  const consulta = window.matchMedia(MOVIMENTO_REDUZIDO);
  consulta.addEventListener("change", avisar);
  return () => consulta.removeEventListener("change", avisar);
}

/**
 * Barra fina no topo da janela que enche conforme o texto do artigo passa. Decorativa
 * (`aria-hidden`). No HTML do servidor não existe: sem JavaScript, não aparece. Com
 * movimento reduzido, muda sem transição (BP-04, AC 10).
 */
export function BarraLeitura({ alvoId = ID_TEXTO_ARTIGO }: { alvoId?: string }) {
  const progresso = useSyncExternalStore(
    assinarRolagem,
    () => {
      const texto = document.getElementById(alvoId);
      return texto ? progressoDeLeitura(texto.getBoundingClientRect(), window.innerHeight) : 0;
    },
    () => null,
  );
  const reduzido = useSyncExternalStore(
    assinarMovimento,
    () => window.matchMedia(MOVIMENTO_REDUZIDO).matches,
    () => false,
  );

  if (progresso === null) return null;
  return (
    <div
      aria-hidden="true"
      data-barra-leitura=""
      className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[3px]"
    >
      <div
        data-barra-leitura-progresso=""
        className="h-full origin-left bg-ouro"
        style={{
          transform: `scaleX(${progresso})`,
          transition: reduzido ? "none" : "transform 150ms linear",
        }}
      />
    </div>
  );
}
