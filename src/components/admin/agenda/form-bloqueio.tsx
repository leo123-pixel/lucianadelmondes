"use client";

import { useActionState, useId, useState } from "react";
import type { EstadoBloqueio, FormBloqueio as Campos } from "@/lib/admin/agenda/bloqueios";
import { cx } from "@/lib/cx";

export type AcaoBloqueio = (anterior: EstadoBloqueio, data: FormData) => Promise<EstadoBloqueio>;

const INICIAL: EstadoBloqueio = { status: "idle" };

const FOCO =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-accent-text)";

const ROTULO = "font-ui text-[1.125rem] text-(--color-text)";

const CAMPO = cx(
  "min-h-[52px] w-full rounded-[14px] border bg-(--color-surface-raised) px-4 font-ui text-[1.125rem] text-(--color-text)",
  FOCO,
);

const borda = (erro?: string) =>
  erro ? "border-(--color-accent-text)" : "border-(--color-border)";

/** O erro junto do campo, ligado por `aria-describedby`, sem depender só da cor. */
function Erro({ id, children }: { id: string; children?: string }) {
  if (!children) return null;
  return (
    <p id={id} role="alert" className="m-0 font-ui text-[1.125rem] text-(--color-accent-text)">
      <span className="font-medium">Atenção:</span> {children}
    </p>
  );
}

function Campo({
  id,
  rotulo,
  nome,
  tipo,
  valor,
  erro,
}: {
  id: string;
  rotulo: string;
  nome: string;
  tipo: "date" | "time" | "text";
  valor: string;
  erro?: string;
}) {
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <label htmlFor={id} className={ROTULO}>
        {rotulo}
      </label>
      <input
        id={id}
        name={nome}
        type={tipo}
        defaultValue={valor}
        aria-invalid={erro ? true : undefined}
        aria-describedby={erro ? `${id}-erro` : undefined}
        className={cx(CAMPO, borda(erro))}
      />
      <Erro id={`${id}-erro`}>{erro}</Erro>
    </div>
  );
}

const VAZIO: Omit<Campos, "id"> = {
  tipo: "dia-inteiro",
  dataInicial: "",
  dataFinal: "",
  data: "",
  inicio: "",
  fim: "",
  motivo: "",
};

/**
 * O formulário de novo bloqueio (AL-04): dia inteiro (uma ou várias datas) ou algumas horas
 * de um dia, e o motivo opcional, só para a equipe. Os campos do outro tipo somem pelo CSS
 * (`:has`), sem JavaScript. O `id` vem da página: o mesmo formulário enviado duas vezes grava
 * um bloqueio só. Cada erro aparece junto do campo que errou.
 */
export function FormBloqueio({ id, acao }: { id: string; acao: AcaoBloqueio }) {
  const [estado, enviar, enviando] = useActionState(acao, INICIAL);
  const base = useId();
  // Salvo, o formulário volta vazio com o id novo que a página manda.
  const form = estado.status === "saved" || !estado.form ? { ...VAZIO, id } : estado.form;
  const erros = estado.erros ?? {};
  const horas = form.tipo === "horas";
  // Cada resposta da ação monta o formulário de novo com os valores devolvidos: refazer os
  // radios com outro `defaultChecked` deixaria o grupo preso ao valor antigo no React.
  const [versao, setVersao] = useState(0);
  const [respondido, setRespondido] = useState(estado);
  if (respondido !== estado) {
    setRespondido(estado);
    setVersao(versao + 1);
  }

  return (
    <div className="flex flex-col gap-6">
      {estado.status === "saved" && (
        <div role="status" className="flex flex-col gap-2 font-ui text-[1.125rem]">
          <p className="m-0 text-(--color-accent-text)">{estado.message}</p>
          {estado.aviso && (
            <>
              <p className="m-0">{estado.aviso}</p>
              <ul
                className="m-0 flex list-disc flex-col gap-1 pl-6"
                data-agendamentos-no-bloqueio=""
              >
                {estado.agendamentos?.map((ag, i) => (
                  <li key={i}>
                    {ag.dia}, {ag.hora}, {ag.nome}
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      )}
      {estado.status === "error" && (
        <p role="alert" className="m-0 font-ui text-[1.125rem] text-(--color-accent-text)">
          {estado.message}
        </p>
      )}

      <form
        key={versao}
        action={enviar}
        noValidate
        aria-label="Novo bloqueio"
        className="flex flex-col gap-6 [&:has([value=dia-inteiro]:checked)_[data-grupo=horas]]:hidden [&:has([value=horas]:checked)_[data-grupo=dia-inteiro]]:hidden"
      >
        <input type="hidden" name="id" value={form.id} />

        <fieldset className="m-0 flex flex-col gap-3 border-0 p-0">
          <legend className={cx(ROTULO, "mb-3")}>Tipo de bloqueio</legend>
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            {(
              [
                ["dia-inteiro", "Dia inteiro"],
                ["horas", "Algumas horas"],
              ] as const
            ).map(([valor, rotulo]) => (
              <label
                key={valor}
                className="inline-flex min-h-11 cursor-pointer items-center gap-3 font-ui text-[1.125rem] text-(--color-text)"
              >
                <input
                  type="radio"
                  name="tipo"
                  value={valor}
                  defaultChecked={form.tipo === valor}
                  className={cx("size-5 accent-(--color-accent-text)", FOCO)}
                />
                {rotulo}
              </label>
            ))}
          </div>
        </fieldset>

        <div data-grupo="dia-inteiro" className="grid gap-4 sm:grid-cols-2">
          <Campo
            id={`${base}-data-inicial`}
            rotulo="Data inicial"
            nome="data-inicial"
            tipo="date"
            valor={form.dataInicial}
            erro={horas ? undefined : erros.data}
          />
          <Campo
            id={`${base}-data-final`}
            rotulo="Data final"
            nome="data-final"
            tipo="date"
            valor={form.dataFinal}
            erro={horas ? undefined : erros.fim}
          />
        </div>

        <div data-grupo="horas" className="grid gap-4 sm:grid-cols-3">
          <Campo
            id={`${base}-data`}
            rotulo="Data"
            nome="data"
            tipo="date"
            valor={form.data}
            erro={horas ? erros.data : undefined}
          />
          <Campo
            id={`${base}-inicio`}
            rotulo="Início"
            nome="inicio"
            tipo="time"
            valor={form.inicio}
            erro={horas ? erros.inicio : undefined}
          />
          <Campo
            id={`${base}-fim`}
            rotulo="Fim"
            nome="fim"
            tipo="time"
            valor={form.fim}
            erro={horas ? erros.fim : undefined}
          />
        </div>

        <Campo
          id={`${base}-motivo`}
          rotulo="Motivo (opcional)"
          nome="motivo"
          tipo="text"
          valor={form.motivo}
          erro={erros.motivo}
        />

        <button
          type="submit"
          disabled={enviando}
          className={cx(
            "inline-flex min-h-[54px] cursor-pointer items-center justify-center self-start rounded-pill bg-ouro px-[30px] font-ui text-[1.125rem] tracking-[0.12em] text-grafite uppercase hover:bg-ouro-luz disabled:cursor-wait disabled:opacity-70",
            FOCO,
          )}
        >
          Salvar bloqueio
        </button>
      </form>
    </div>
  );
}
