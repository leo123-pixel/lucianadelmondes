import {
  avisoMarcadosNoPeriodo,
  type Bloqueio,
  descreverPeriodo,
} from "@/lib/admin/agenda/bloqueios";
import type { Agendamento } from "@/lib/admin/agenda/leitura";
import { formatarQuando } from "@/lib/admin/agenda/periodo";
import { Aviso } from "./aviso";
import { TEXTO } from "./estilos";

/** Os agendamentos que continuam marcados no período do bloqueio salvo (AL-04, AC 5). */
export function MarcadosNoPeriodo({ agendamentos }: { agendamentos: Agendamento[] }) {
  if (agendamentos.length === 0) return null;
  return (
    <Aviso>
      <p className="m-0">{avisoMarcadosNoPeriodo(agendamentos.length)}</p>
      <ul className="m-0 mt-2 grid list-none gap-1 p-0">
        {agendamentos.map((a) => (
          <li key={a.id}>{`${formatarQuando(a.inicio)} · ${a.nome}`}</li>
        ))}
      </ul>
    </Aviso>
  );
}

/** Os bloqueios que ainda não terminaram, com o período e o motivo (AL-04, AC 6). */
export function ListaBloqueios({ bloqueios }: { bloqueios: Bloqueio[] }) {
  return (
    <section aria-labelledby="bloqueios-marcados" className="grid content-start gap-4">
      <h2 id="bloqueios-marcados" className="m-0 text-[1.5rem] leading-tight">
        Bloqueios marcados
      </h2>
      {bloqueios.length === 0 ? (
        <p className={TEXTO}>Nenhum bloqueio marcado.</p>
      ) : (
        <ul className="m-0 list-none overflow-hidden rounded-card border border-(--color-border) bg-(--color-surface-raised) p-0">
          {bloqueios.map((b) => (
            <li
              key={b.id}
              className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 border-b border-(--color-border) px-5 py-4 last:border-b-0"
            >
              <div className="min-w-0">
                <p className={`${TEXTO} font-medium`}>{descreverPeriodo(b.inicio, b.fim)}</p>
                {b.motivo && <p className={`${TEXTO} break-words`}>{b.motivo}</p>}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
