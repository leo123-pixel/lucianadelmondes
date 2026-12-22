import Link from "next/link";
import { cx } from "@/lib/cx";
import {
  enderecoDaAgenda,
  type Filtros as FiltrosDaUrl,
  PERIODOS,
} from "@/lib/admin/agenda/periodo";
import { ROTULO_STATUS, STATUS } from "@/lib/admin/agenda/status";
import { FOCO, TEXTO } from "../estilos";

function Opcao({ href, atual, children }: { href: string; atual: boolean; children: string }) {
  return (
    <li>
      <Link
        href={href}
        scroll={false}
        aria-current={atual ? "true" : undefined}
        className={cx(
          "inline-flex min-h-11 items-center rounded-pill px-4 font-ui text-[1.125rem] no-underline transition-colors duration-200",
          atual ? "bg-grafite text-off-white" : "text-(--color-text) hover:text-accent",
          FOCO,
        )}
      >
        {children}
      </Link>
    </li>
  );
}

const LISTA =
  "m-0 flex list-none flex-wrap gap-1 rounded-[24px] border border-(--color-border) bg-(--color-surface-raised) p-1";

/**
 * Filtros da lista (AL-01, AC 3 e 4): links comuns, com o filtro na URL. Trocar o período
 * mantém o status e o contrário também; os dois voltam à primeira página.
 */
export function Filtros({ filtros }: { filtros: FiltrosDaUrl }) {
  const { periodo, status, fora } = filtros;
  return (
    <div className="grid gap-3">
      <nav aria-label="Período">
        <ul className={LISTA}>
          {PERIODOS.map((p) => (
            <Opcao
              key={p.valor}
              href={enderecoDaAgenda({ periodo: p.valor, status })}
              atual={!fora && p.valor === periodo}
            >
              {p.rotulo}
            </Opcao>
          ))}
        </ul>
      </nav>
      <nav aria-label="Status">
        <ul className={LISTA}>
          <Opcao href={enderecoDaAgenda({ periodo })} atual={!fora && status === null}>
            Todos
          </Opcao>
          {STATUS.map((s) => (
            <Opcao
              key={s}
              href={enderecoDaAgenda({ periodo, status: s })}
              atual={!fora && s === status}
            >
              {ROTULO_STATUS[s]}
            </Opcao>
          ))}
        </ul>
      </nav>
      {fora && <p className={TEXTO}>Só os agendamentos futuros fora do horário de atendimento.</p>}
    </div>
  );
}
