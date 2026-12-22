import type { ReactNode } from "react";
import { cx } from "@/lib/cx";
import { TEXTO } from "./estilos";

/**
 * O cartão com tabela da captura 14, usado na Vitrine e nos Leads. Abaixo de 1024 px cada
 * linha vira um bloco, com o nome da coluna antes do dado. Os `role` mantêm a tabela para o
 * leitor de tela, que a perderia com o `display` trocado.
 */
export function CartaoTabela({
  id,
  titulo,
  nota,
  vazio,
  colunas,
  children,
}: {
  id: string;
  titulo: string;
  nota: ReactNode;
  /** A frase no lugar da tabela quando não há linhas. */
  vazio: string | null;
  /** Nome e largura de cada coluna; `oculto` só aparece para o leitor de tela. */
  colunas: { nome: string; largura: string; oculto?: boolean }[];
  children: ReactNode;
}) {
  return (
    <section
      aria-labelledby={id}
      className="min-w-0 overflow-hidden rounded-card border border-(--color-border) bg-(--color-surface-raised)"
    >
      <div className="flex min-h-[71px] flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b border-(--color-border) px-6 py-4">
        <h2 id={id} className="m-0 font-display text-[1.25rem] leading-tight font-normal uppercase">
          {titulo}
        </h2>
        {nota}
      </div>
      {vazio ? (
        <p className={cx(TEXTO, "px-6 py-10")}>{vazio}</p>
      ) : (
        <table
          role="table"
          aria-labelledby={id}
          className="block w-full border-collapse font-ui text-[1.125rem] leading-normal lg:table lg:table-fixed"
        >
          <thead role="rowgroup" className="max-lg:sr-only">
            <tr role="row" className="border-b border-(--color-border)">
              {colunas.map((c) => (
                <th
                  key={c.nome}
                  role="columnheader"
                  scope="col"
                  style={{ width: c.largura }}
                  className="px-4 py-3 text-left font-ui text-ui font-medium uppercase"
                >
                  <span className={c.oculto ? "sr-only" : undefined}>{c.nome}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody role="rowgroup" className="block lg:table-row-group">
            {children}
          </tbody>
        </table>
      )}
    </section>
  );
}

export function Linha({ children }: { children: ReactNode }) {
  return (
    <tr
      role="row"
      className="grid gap-2 border-b border-(--color-border) px-5 py-4 last:border-b-0 lg:table-row lg:p-0"
    >
      {children}
    </tr>
  );
}

/** Uma célula; `rotulo` é o nome da coluna, mostrado só no bloco do celular. */
export function Celula({
  rotulo,
  className,
  children,
}: {
  rotulo?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <td
      role="cell"
      className={cx(
        "flex min-w-0 flex-wrap items-center gap-x-3 break-words lg:table-cell lg:px-4 lg:py-3.5 lg:align-middle",
        className,
      )}
    >
      {rotulo && (
        <span aria-hidden="true" className="lg:hidden">
          {`${rotulo}:`}
        </span>
      )}
      {children}
    </td>
  );
}

/** Selo da captura, com as cores do Manual: cheio para o que está valendo, claro para o resto. */
export function Selo({
  tom,
  children,
}: {
  tom: "forte" | "destaque" | "neutro";
  children: string;
}) {
  return (
    <span
      className={cx(
        "inline-block rounded-pill px-3 py-0.5 text-grafite",
        tom === "forte" && "bg-ouro-luz",
        tom === "destaque" && "border border-bronze",
        tom === "neutro" && "bg-cinza-nevoa/50",
      )}
    >
      {children}
    </span>
  );
}
