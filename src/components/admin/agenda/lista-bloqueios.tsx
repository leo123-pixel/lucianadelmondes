"use client";

import { useActionState, useId } from "react";
import {
  type BloqueioGravado,
  type EstadoLista,
  perguntaApagar,
  periodoDoBloqueio,
} from "@/lib/admin/agenda/bloqueios";
import { cx } from "@/lib/cx";

export type AcaoLista = (anterior: EstadoLista, data: FormData) => Promise<EstadoLista>;

const INICIAL: EstadoLista = { status: "idle" };

const FOCO =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-accent-text)";

const BOTAO = cx(
  "inline-flex min-h-11 cursor-pointer items-center justify-center rounded-pill border px-5 font-ui text-[1.125rem] tracking-[0.08em] uppercase disabled:cursor-wait disabled:opacity-70",
  FOCO,
);

const BOTAO_CONTORNO = cx(
  BOTAO,
  "border-(--color-accent-text)/55 text-(--color-text) hover:border-(--color-accent-text)",
);

/**
 * Os bloqueios que ainda não terminaram (AL-04 AC 6), em ordem de início, com o período e o
 * motivo. "Apagar" pede confirmação ("Apagar bloqueio" e "Voltar") pela Server Action, sem
 * JavaScript; só a confirmação apaga.
 */
export function ListaBloqueios({
  bloqueios,
  acao,
}: {
  bloqueios: BloqueioGravado[];
  acao: AcaoLista;
}) {
  const [estado, enviar, enviando] = useActionState(acao, INICIAL);
  const titulo = useId();
  const ordenados = bloqueios.toSorted(
    (a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime(),
  );

  return (
    <section aria-labelledby={titulo} className="flex flex-col gap-4">
      <h2 id={titulo} className="m-0 font-body text-[1.625rem] leading-tight font-normal">
        Próximos bloqueios
      </h2>
      {estado.status === "deleted" && (
        <p role="status" className="m-0 font-ui text-[1.125rem] text-(--color-accent-text)">
          {estado.message}
        </p>
      )}
      {estado.status === "error" && (
        <p role="alert" className="m-0 font-ui text-[1.125rem] text-(--color-accent-text)">
          {estado.message}
        </p>
      )}
      {ordenados.length === 0 ? (
        <p className="m-0 font-ui text-[1.125rem] text-(--color-text-muted)">
          Nenhum bloqueio marcado.
        </p>
      ) : (
        <ul aria-labelledby={titulo} className="m-0 flex list-none flex-col gap-3 p-0">
          {ordenados.map((bloqueio) => {
            const periodo = periodoDoBloqueio(bloqueio.startsAt, bloqueio.endsAt);
            const confirmando = estado.status === "confirmar" && estado.id === bloqueio.id;
            return (
              <li
                key={bloqueio.id}
                data-bloqueio={bloqueio.id}
                className="flex flex-col gap-3 rounded-[18px] border border-(--color-border) bg-(--color-surface-raised) p-5"
              >
                <div className="flex flex-col gap-1 font-ui text-[1.125rem]">
                  <p className="m-0 text-(--color-text)" data-periodo="">
                    {periodo}
                  </p>
                  {bloqueio.reason && (
                    <p className="m-0 text-(--color-text-muted)" data-motivo="">
                      {bloqueio.reason}
                    </p>
                  )}
                </div>
                <form action={enviar} className="flex flex-col gap-3">
                  <input type="hidden" name="id" value={bloqueio.id} />
                  {confirmando ? (
                    <>
                      <p role="alert" className="m-0 font-ui text-[1.125rem] text-(--color-text)">
                        {perguntaApagar(bloqueio)}
                      </p>
                      <div className="flex flex-wrap gap-3">
                        <button
                          type="submit"
                          name="acao"
                          value="apagar"
                          disabled={enviando}
                          className={cx(
                            BOTAO,
                            "border-ouro bg-ouro text-grafite hover:bg-ouro-luz",
                          )}
                        >
                          Apagar bloqueio
                        </button>
                        <button
                          type="submit"
                          name="acao"
                          value="voltar"
                          disabled={enviando}
                          className={BOTAO_CONTORNO}
                        >
                          Voltar
                        </button>
                      </div>
                    </>
                  ) : (
                    <button
                      type="submit"
                      name="acao"
                      value="pedir"
                      disabled={enviando}
                      aria-label={`Apagar o bloqueio de ${periodo}`}
                      className={cx(BOTAO_CONTORNO, "self-start")}
                    >
                      Apagar
                    </button>
                  )}
                </form>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
