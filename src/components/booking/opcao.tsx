import type { ReactNode } from "react";
import { cx } from "@/lib/cx";

type OpcaoProps = {
  name: string;
  value: string;
  checked: boolean;
  onSelect: (value: string) => void;
  titulo: ReactNode;
  detalhe?: ReactNode;
  /** Texto à direita, como a duração. */
  lateral?: ReactNode;
};

/**
 * Cartão de escolha dos passos 1 e 2: um rádio nativo (setas e espaço escolhem) com o
 * cartão inteiro como alvo; o escolhido ganha a borda ouro e o fundo elevado.
 */
export function Opcao({ name, value, checked, onSelect, titulo, detalhe, lateral }: OpcaoProps) {
  return (
    <label
      className={cx(
        "relative flex min-h-11 cursor-pointer items-center gap-6 rounded-[14px] border px-6 py-5 transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-(--color-accent-text)",
        checked
          ? "border-(--color-accent-text) bg-(--color-surface-featured)"
          : "border-(--color-border) hover:border-(--color-accent-text)/60",
      )}
    >
      <input
        type="radio"
        name={name}
        value={value}
        checked={checked}
        onChange={() => onSelect(value)}
        // Invisível e por cima do cartão: clique, toque e alvo de 44 px são o próprio rádio.
        className="absolute inset-0 z-10 m-0 size-full cursor-pointer appearance-none rounded-[14px] opacity-0"
      />
      <span className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="font-body text-[1.625rem] leading-tight text-(--color-text)">
          {titulo}
        </span>
        {detalhe && (
          <span className="font-ui text-[1.125rem] text-(--color-text-muted)">{detalhe}</span>
        )}
      </span>
      {lateral && (
        <span className="shrink-0 font-ui text-[0.9375rem] tracking-[0.12em] text-(--color-accent-text)">
          {lateral}
        </span>
      )}
    </label>
  );
}

/** Título do passo: recebe o foco quando o passo muda (BK-03, AC 9). */
export function TituloPasso({ id, children }: { id: string; children: ReactNode }) {
  return (
    <h2
      id={id}
      tabIndex={-1}
      data-titulo-passo=""
      className="m-0 font-display text-[1.875rem] leading-tight font-normal text-(--color-text) uppercase outline-none"
    >
      {children}
    </h2>
  );
}

/** Aviso do passo, anunciado quando aparece. */
export function AvisoPasso({ children }: { children: ReactNode }) {
  return (
    <p role="alert" className="m-0 font-ui text-[1.125rem] text-(--color-accent-text)">
      <span className="font-medium">Atenção:</span> {children}
    </p>
  );
}
