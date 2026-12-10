import type { ReactNode } from "react";
import { cx } from "@/lib/cx";

export type AccordionItem = { id: string; pergunta: string; resposta: ReactNode };

type AccordionProps = {
  items: AccordionItem[];
  /** Abre a primeira pergunta, como no FAQ da Home. */
  firstOpen?: boolean;
  className?: string;
};

/**
 * Perguntas em `details`/`summary`: abre e fecha com clique, Enter e Espaço, expõe o
 * estado aberto à tecnologia assistiva e mostra as respostas sem JavaScript (PG-09).
 * O sinal "+" gira até virar "×" quando a pergunta está aberta; no celular vira "−",
 * como as capturas de cada largura.
 */
export function Accordion({ items, firstOpen = false, className }: AccordionProps) {
  return (
    <div className={cx("border-t border-(--color-accent-text)/30", className)} data-accordion="">
      {items.map((item, index) => (
        <details
          key={item.id}
          id={item.id}
          open={firstOpen && index === 0}
          className="group border-b border-(--color-accent-text)/30"
        >
          <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-6 py-6 text-[1.3125rem] leading-snug md:py-7 md:text-[1.625rem] text-(--color-text) transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--color-accent-text) [&::-webkit-details-marker]:hidden">
            <span>{item.pergunta}</span>
            <svg
              width="18"
              height="18"
              viewBox="0 0 18 18"
              aria-hidden="true"
              className="shrink-0 text-accent transition-transform duration-300 motion-reduce:transition-none md:group-open:rotate-45"
            >
              <path d="M2 9h14" stroke="currentColor" strokeWidth="1.5" />
              <path
                d="M9 2v14"
                stroke="currentColor"
                strokeWidth="1.5"
                className="max-md:group-open:opacity-0"
                data-traco-vertical=""
              />
            </svg>
          </summary>
          <div className="max-w-[48rem] pb-8 text-body text-muted">{item.resposta}</div>
        </details>
      ))}
    </div>
  );
}
