import Link from "next/link";
import {
  type Atendimento,
  quando,
  ROTULOS_MODALIDADE,
  urlDaAgenda,
} from "@/lib/admin/agenda/apresentacao";
import type { Filtros } from "@/lib/admin/agenda/periodo";
import { ROTULOS_STATUS } from "@/lib/admin/agenda/status";
import { cx } from "@/lib/cx";

export const LISTA_VAZIA = "Nenhum agendamento neste período.";

const FOCO =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-accent-text)";

const LINK_PAGINA = cx(
  "inline-flex min-h-11 items-center rounded-pill border border-(--color-accent-text)/55 px-5 font-ui text-[1.125rem] text-(--color-text) no-underline hover:border-(--color-accent-text)",
  FOCO,
);

/**
 * A lista da Agenda (AL-01, no lugar da grade da captura 12, AD-045): cada agendamento é um
 * link que abre o painel "Atendimento selecionado" (`?id=`), com o dia e a hora em Campo
 * Grande, o nome, o tipo, a modalidade, o status, o modelo e a origem quando houver.
 * "Anteriores" e "Próximos" levam às páginas de 50 com os mesmos filtros.
 */
export function ListaAgendamentos({
  linhas,
  filtros,
  temAnteriores,
  temProximos,
}: {
  linhas: Atendimento[];
  filtros: Filtros;
  temAnteriores: boolean;
  temProximos: boolean;
}) {
  return (
    <div data-lista-agendamentos="" className="flex flex-col gap-6">
      {linhas.length === 0 ? (
        <p className="m-0 rounded-[18px] border border-(--color-border) bg-(--color-surface-raised) p-6 font-ui text-[1.125rem]">
          {LISTA_VAZIA}
        </p>
      ) : (
        <ol
          aria-label="Agendamentos"
          className="m-0 list-none overflow-hidden rounded-[18px] border border-(--color-border) bg-(--color-surface-raised) p-0"
        >
          {linhas.map((linha) => {
            const { dia, hora } = quando(linha.startsAt);
            const escolhido = linha.id === filtros.id;
            return (
              <li
                key={linha.id}
                data-agendamento={linha.id}
                className="border-b border-(--color-border) last:border-b-0"
              >
                <Link
                  href={urlDaAgenda(filtros, { id: linha.id })}
                  aria-current={escolhido ? "true" : undefined}
                  className={cx(
                    "grid gap-x-6 gap-y-1 px-5 py-4 font-ui text-[1.125rem] text-(--color-text) no-underline hover:bg-(--color-surface) sm:grid-cols-[10.5rem_1fr_auto]",
                    escolhido &&
                      "bg-(--color-surface) shadow-[inset_4px_0_0_var(--color-accent-text)]",
                    FOCO,
                  )}
                >
                  <span data-quando="" className="whitespace-nowrap tabular-nums">
                    {dia} · {hora}
                  </span>
                  <span className="flex min-w-0 flex-col gap-1">
                    <span data-nome="" className="font-body text-[1.375rem] leading-tight">
                      {linha.nome}
                    </span>
                    <span data-detalhes="" className="text-(--color-text-muted)">
                      {linha.tipo} · {ROTULOS_MODALIDADE[linha.modalidade]}
                    </span>
                    {(linha.modelo || linha.origem) && (
                      <span data-extra="" className="text-(--color-text-muted)">
                        {[
                          linha.modelo && `Modelo: ${linha.modelo}`,
                          linha.origem && `Origem: ${linha.origem}`,
                        ]
                          .filter(Boolean)
                          .join(" · ")}
                      </span>
                    )}
                  </span>
                  <span data-status="" className="text-(--color-accent-text) sm:text-right">
                    {ROTULOS_STATUS[linha.status]}
                  </span>
                </Link>
              </li>
            );
          })}
        </ol>
      )}
      {(temAnteriores || temProximos) && (
        <nav aria-label="Páginas da lista" className="flex flex-wrap gap-3">
          {temAnteriores && (
            <Link
              href={urlDaAgenda(filtros, { pagina: filtros.pagina - 1, id: null })}
              className={LINK_PAGINA}
            >
              Anteriores
            </Link>
          )}
          {temProximos && (
            <Link
              href={urlDaAgenda(filtros, { pagina: filtros.pagina + 1, id: null })}
              className={cx(LINK_PAGINA, "ml-auto")}
            >
              Próximos
            </Link>
          )}
        </nav>
      )}
    </div>
  );
}
