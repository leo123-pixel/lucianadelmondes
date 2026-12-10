import { Fragment } from "react";
import { cx } from "@/lib/cx";

/** As seis queixas da faixa da Home, na ordem da captura. */
export const QUEIXAS = [
  "Escuto, mas não entendo",
  "Parece que todo mundo fala baixo",
  "Em casa reclamam do volume da TV",
  "Tenho zumbido",
  "Não entendo reuniões em grupo",
  "Preciso olhar os lábios para entender",
] as const;

function Lista({ copia }: { copia?: boolean }) {
  return (
    <ul
      className="m-0 flex list-none items-center gap-14 p-0 pr-14"
      aria-hidden={copia || undefined}
      data-copia={copia ? "" : undefined}
    >
      {QUEIXAS.map((queixa) => (
        <Fragment key={queixa}>
          <li>“{queixa}”</li>
          <li aria-hidden="true" className="text-accent">
            ·
          </li>
        </Fragment>
      ))}
    </ul>
  );
}

/**
 * Faixa de queixas em loop. A lista vem duas vezes para o laço não ter emenda; a cópia
 * fica fora da árvore de acessibilidade. Passa o mouse ou o foco e ela para.
 */
export function FaixaQueixas({ className }: { className?: string }) {
  return (
    <div
      // Focável para quem usa teclado conseguir pausar o movimento.
      tabIndex={0}
      role="region"
      aria-label="Queixas que ouvimos no consultório"
      className={cx(
        "faixa-pausa overflow-hidden border-y border-ouro/25 bg-grafite py-[22px] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ouro",
        className,
      )}
      data-surface="dark"
      data-faixa-queixas=""
    >
      <div className="anim-faixa flex w-max font-body text-[1.75rem] whitespace-nowrap text-cinza-nevoa italic">
        <Lista />
        <Lista copia />
      </div>
    </div>
  );
}
