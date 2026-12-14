import { cx } from "@/lib/cx";

/** Os 5 passos de `captures/agendar.png`, na ordem. */
export const PASSOS = [
  "Atendimento",
  "Modalidade",
  "Dia e horário",
  "Seus dados",
  "Confirmação",
] as const;

type PassosProps = {
  /** Passo atual, de 1 a 5. Os anteriores, inclusive um pulado, contam como feitos. */
  atual: number;
  className?: string;
};

/**
 * Lista dos passos do agendamento (BK-03): número no círculo, o atual em ouro com
 * `aria-current="step"`, os feitos com o sinal de feito e "(feito)" para a leitura de tela.
 */
export function Passos({ atual, className }: PassosProps) {
  return (
    <ol
      aria-label="Passos do agendamento"
      className={cx("m-0 flex list-none flex-col gap-6 p-0", className)}
    >
      {PASSOS.map((nome, i) => {
        const numero = i + 1;
        const corrente = numero === atual;
        const feito = numero < atual;
        return (
          <li
            key={nome}
            aria-current={corrente ? "step" : undefined}
            data-feito={feito ? "" : undefined}
            className="flex items-center gap-4 font-ui text-[1rem] tracking-[0.08em]"
          >
            <span
              aria-hidden="true"
              className={cx(
                "flex size-[34px] shrink-0 items-center justify-center rounded-full border text-[0.875rem]",
                corrente
                  ? "border-ouro bg-ouro text-grafite"
                  : feito
                    ? "border-(--color-accent-text) text-(--color-accent-text)"
                    : "border-(--color-border) text-(--color-text-muted)",
              )}
            >
              {feito ? "✓" : numero}
            </span>
            <span className={corrente ? "text-(--color-text)" : "text-(--color-text-muted)"}>
              {nome}
              {feito && <span className="sr-only"> (feito)</span>}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
