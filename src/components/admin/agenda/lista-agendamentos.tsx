import Link from "next/link";
import { cx } from "@/lib/cx";
import type { Agendamento, Lista } from "@/lib/admin/agenda/leitura";
import { POR_PAGINA } from "@/lib/admin/banco";
import { enderecoDaAgenda, type Filtros, formatarQuando } from "@/lib/admin/agenda/periodo";
import { ROTULO_STATUS } from "@/lib/admin/agenda/status";
import { BOTAO_CLARO, FOCO, TEXTO } from "../estilos";

export const MODALIDADE: Record<Agendamento["modalidade"], string> = {
  presencial: "Presencial",
  teleconsulta: "Teleconsulta",
};

/** De onde o agendamento veio; uma origem nova aparece como está gravada. */
const ORIGEM: Record<string, string> = {
  agendar: "Página de agendamento",
  "landing-avaliacao": "Landing de avaliação",
};

/**
 * A lista no lugar da grade da captura (AL-01, AC 2, 5 e 6). Cada linha é um link que abre o
 * painel do atendimento, com os filtros mantidos.
 */
export function ListaAgendamentos({
  lista,
  filtros,
  selecionado,
}: {
  lista: Lista;
  filtros: Filtros;
  selecionado?: string;
}) {
  const atual = { ...filtros, pagina: lista.pagina };
  const anterior = lista.pagina > 1;
  const proxima = lista.pagina * POR_PAGINA < lista.total;

  if (lista.linhas.length === 0)
    return (
      <p className={cx(TEXTO, "rounded-card bg-(--color-surface-raised) px-6 py-10")}>
        Nenhum agendamento neste período.
      </p>
    );

  return (
    <div className="grid gap-5">
      <ul
        aria-label="Agendamentos"
        className="m-0 list-none overflow-hidden rounded-card border border-(--color-border) bg-(--color-surface-raised) p-0"
      >
        {lista.linhas.map((a) => (
          <li key={a.id} className="border-b border-(--color-border) last:border-b-0">
            <Link
              href={`${enderecoDaAgenda(atual, { ag: a.id })}#atendimento`}
              aria-current={a.id === selecionado ? "true" : undefined}
              className={cx(
                "grid gap-x-5 gap-y-1 px-5 py-4 font-ui text-[1.125rem] leading-normal text-(--color-text) no-underline transition-colors duration-200 @xl:grid-cols-[10.5rem_minmax(0,1fr)_auto]",
                a.id === selecionado
                  ? "shadow-[inset_4px_0_0_var(--color-ouro)]"
                  : "hover:bg-(--color-surface)",
                FOCO,
                "focus-visible:-outline-offset-2",
              )}
            >
              <span className="font-medium">{formatarQuando(a.inicio)}</span>
              <span className="grid min-w-0 gap-0.5">
                <span className="font-medium break-words">{a.nome}</span>
                <span>{`${a.tipo} · ${MODALIDADE[a.modalidade]}`}</span>
                {a.modelo && <span>{`Modelo de interesse: ${a.modelo}`}</span>}
                {a.origem && <span>{`Origem: ${ORIGEM[a.origem] ?? a.origem}`}</span>}
              </span>
              <span className="font-medium text-accent">{ROTULO_STATUS[a.status]}</span>
            </Link>
          </li>
        ))}
      </ul>
      {(anterior || proxima) && (
        <nav aria-label="Páginas" className="flex flex-wrap justify-between gap-3">
          {anterior ? (
            <Link
              href={enderecoDaAgenda({ ...atual, pagina: lista.pagina - 1 })}
              className={BOTAO_CLARO}
            >
              Anteriores
            </Link>
          ) : (
            <span />
          )}
          {proxima && (
            <Link
              href={enderecoDaAgenda({ ...atual, pagina: lista.pagina + 1 })}
              className={BOTAO_CLARO}
            >
              Próximos
            </Link>
          )}
        </nav>
      )}
    </div>
  );
}
