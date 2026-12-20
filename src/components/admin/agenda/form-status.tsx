"use client";

import { useActionState, useId } from "react";
import type { EstadoStatus } from "@/lib/admin/agenda/alterar-status";
import type { StatusAgendamento } from "@/lib/admin/agenda/periodo";
import { ROTULOS_STATUS } from "@/lib/admin/agenda/status";
import { cx } from "@/lib/cx";

export type AcaoStatus = (anterior: EstadoStatus, data: FormData) => Promise<EstadoStatus>;

const INICIAL: EstadoStatus = { status: "idle" };

const FOCO =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-accent-text)";

const BOTAO = cx(
  "inline-flex min-h-11 cursor-pointer items-center justify-center rounded-pill border px-5 font-ui text-[1.125rem] tracking-[0.08em] uppercase transition-colors duration-200 disabled:cursor-wait disabled:opacity-70",
  FOCO,
);

/** Botão claro sobre o painel escuro. */
const BOTAO_CONTORNO = cx(
  BOTAO,
  "border-(--color-accent-text)/55 text-(--color-text) hover:border-(--color-accent-text)",
);

/**
 * "Alterar status" do painel (AL-02): o select abre no status atual (primeira opção, sem
 * valor, que não grava nada), seguido só das mudanças válidas, e "Salvar status" (AD-046),
 * sobre a Server Action com `useActionState`, que funciona sem JavaScript.
 * "Cancelado" volta pedindo confirmação com "Cancelar atendimento" e "Voltar".
 */
export function FormStatus({
  id,
  status,
  mudancas,
  acao,
}: {
  id: string;
  status: StatusAgendamento;
  mudancas: StatusAgendamento[];
  acao: AcaoStatus;
}) {
  const [estado, enviar, enviando] = useActionState(acao, INICIAL);
  const campo = useId();

  const ocultos = (
    <>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="de" value={status} />
    </>
  );

  if (estado.status === "confirmar") {
    return (
      <form action={enviar} className="flex flex-col gap-4" data-confirmar-cancelamento="">
        {ocultos}
        <input type="hidden" name="para" value="cancelado" />
        <p role="alert" className="m-0 font-ui text-[1.125rem] text-(--color-text)">
          {estado.message}
        </p>
        <div className="flex flex-wrap gap-3">
          <button
            type="submit"
            name="confirmado"
            value="1"
            disabled={enviando}
            className={cx(BOTAO, "border-ouro bg-ouro text-grafite hover:bg-ouro-luz")}
          >
            Cancelar atendimento
          </button>
          <button
            type="submit"
            name="voltar"
            value="1"
            disabled={enviando}
            className={BOTAO_CONTORNO}
          >
            Voltar
          </button>
        </div>
      </form>
    );
  }

  const sucesso = estado.status === "ok";
  return (
    <div className="flex flex-col gap-4">
      {estado.status !== "idle" && (
        <p
          role={sucesso ? "status" : "alert"}
          data-mensagem-status=""
          className="m-0 font-ui text-[1.125rem] text-(--color-accent-text)"
        >
          {estado.message}
        </p>
      )}
      {mudancas.length > 0 && (
        <form action={enviar} className="flex flex-col gap-3">
          {ocultos}
          <label
            htmlFor={campo}
            className="font-ui text-[1.125rem] tracking-[0.14em] text-(--color-text-muted) uppercase"
          >
            Alterar status
          </label>
          {/* O botão ao lado do select (AD-046); em telas estreitas, quebra para baixo. */}
          <div className="flex flex-wrap items-center gap-3">
            <select
              id={campo}
              name="para"
              defaultValue=""
              className={cx(
                "min-h-[52px] min-w-36 flex-1 rounded-[12px] border border-(--color-border) bg-(--color-surface-sunken) px-4 font-ui text-[1.125rem] text-(--color-text)",
                FOCO,
              )}
            >
              {/* Abre mostrando o status atual; escolhê-lo não grava nada. */}
              <option value="">{ROTULOS_STATUS[status]}</option>
              {mudancas.map((proximo) => (
                <option key={proximo} value={proximo}>
                  {ROTULOS_STATUS[proximo]}
                </option>
              ))}
            </select>
            <button type="submit" disabled={enviando} className={cx(BOTAO_CONTORNO, "shrink-0")}>
              Salvar status
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
