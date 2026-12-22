import Link from "next/link";
import {
  avisoMarcadosNoPeriodo,
  type Bloqueio,
  descreverPeriodo,
} from "@/lib/admin/agenda/bloqueios";
import type { Agendamento } from "@/lib/admin/agenda/leitura";
import { formatarQuando } from "@/lib/admin/agenda/periodo";
import { Aviso } from "../aviso";
import { BotaoEnviar } from "../botao-enviar";
import { LINK, TEXTO } from "../estilos";
import type { AcaoDeFormulario } from "./form-status";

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

const PAGINA = "/admin/agenda/bloqueios";

/** A confirmação no lugar da linha: "Voltar" é um link, então vale também sem JavaScript. */
function ConfirmarApagar({ bloqueio, acao }: { bloqueio: Bloqueio; acao: AcaoDeFormulario }) {
  return (
    <form action={acao} aria-label="Apagar bloqueio" className="grid w-full gap-4">
      <input type="hidden" name="id" value={bloqueio.id} />
      <p role="alert" className={TEXTO}>
        {`Apagar o bloqueio de ${descreverPeriodo(bloqueio.inicio, bloqueio.fim)}? Os horários voltam a aparecer no site.`}
      </p>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <BotaoEnviar>Apagar bloqueio</BotaoEnviar>
        <Link href={PAGINA} scroll={false} className={LINK}>
          Voltar
        </Link>
      </div>
    </form>
  );
}

/**
 * Os bloqueios que ainda não terminaram, com o período e o motivo (AL-04, AC 6). `apagar` é
 * o id do bloqueio que espera a confirmação (AC 7).
 */
export function ListaBloqueios({
  bloqueios,
  apagar,
  acaoApagar,
}: {
  bloqueios: Bloqueio[];
  apagar: string;
  acaoApagar: AcaoDeFormulario;
}) {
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
              {b.id === apagar ? (
                <ConfirmarApagar bloqueio={b} acao={acaoApagar} />
              ) : (
                <>
                  <div className="min-w-0">
                    <p className={`${TEXTO} font-medium`}>{descreverPeriodo(b.inicio, b.fim)}</p>
                    {b.motivo && <p className={`${TEXTO} break-words`}>{b.motivo}</p>}
                  </div>
                  <Link
                    href={`${PAGINA}?apagar=${b.id}`}
                    scroll={false}
                    aria-label={`Apagar bloqueio de ${descreverPeriodo(b.inicio, b.fim)}`}
                    className={LINK}
                  >
                    Apagar
                  </Link>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
