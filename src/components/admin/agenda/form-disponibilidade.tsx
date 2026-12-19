"use client";

import Link from "next/link";
import { useActionState, useId } from "react";
import { DIAS, type EstadoDisponibilidade, INTERVALOS } from "@/lib/admin/agenda/disponibilidade";
import { cx } from "@/lib/cx";

export type AcaoDisponibilidade = (
  anterior: EstadoDisponibilidade,
  data: FormData,
) => Promise<EstadoDisponibilidade>;

const FOCO =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-accent-text)";

const ROTULO = "font-ui text-[1.125rem] text-(--color-text)";

const CAMPO = cx(
  "min-h-[52px] rounded-[14px] border bg-(--color-surface-raised) px-4 font-ui text-[1.125rem] text-(--color-text)",
  FOCO,
);

const BOTAO = cx(
  "inline-flex min-h-11 cursor-pointer items-center justify-center rounded-pill border border-(--color-accent-text)/55 px-5 font-ui text-[1.125rem] text-(--color-text) hover:border-(--color-accent-text) disabled:cursor-wait disabled:opacity-70",
  FOCO,
);

const borda = (erro?: string) =>
  erro ? "border-(--color-accent-text)" : "border-(--color-border)";

/** O erro junto do que errou, ligado por `aria-describedby`, sem depender só da cor. */
function Erro({ id, children }: { id: string; children?: string }) {
  if (!children) return null;
  return (
    <p id={id} role="alert" className="m-0 font-ui text-[1.125rem] text-(--color-accent-text)">
      <span className="font-medium">Atenção:</span> {children}
    </p>
  );
}

const maiuscula = (texto: string) => texto.charAt(0).toUpperCase() + texto.slice(1);

/**
 * O formulário da disponibilidade (AL-03): segunda a domingo com as faixas, "Adicionar
 * faixa" e "Remover" (botões de envio que a ação devolve sem gravar, sem JavaScript), os três
 * campos e "Salvar disponibilidade". Cada erro aparece junto da faixa, do dia ou do campo.
 */
export function FormDisponibilidade({
  inicial,
  acao,
}: {
  inicial: EstadoDisponibilidade;
  acao: AcaoDisponibilidade;
}) {
  const [estado, enviar, enviando] = useActionState(acao, inicial);
  const id = useId();
  const { form, erros } = estado;

  return (
    <div className="flex flex-col gap-8">
      {estado.status === "saved" && (
        <div role="status" className="flex flex-col gap-2 font-ui text-[1.125rem]">
          <p className="m-0 text-(--color-accent-text)">{estado.message}</p>
          {estado.aviso && (
            <p className="m-0" data-aviso-fora="">
              {estado.aviso}{" "}
              <Link
                href="/admin/agenda"
                className={cx("inline-flex min-h-11 items-center text-accent underline", FOCO)}
              >
                Ver na lista
              </Link>
            </p>
          )}
        </div>
      )}
      {estado.status === "error" && (
        <p role="alert" className="m-0 font-ui text-[1.125rem] text-(--color-accent-text)">
          {estado.message}
        </p>
      )}

      {/* Depois de cada envio, o React volta os campos aos valores devolvidos pela ação. */}
      <form action={enviar} noValidate aria-label="Disponibilidade" className="flex flex-col gap-8">
        {/* O Enter num campo salva (o primeiro botão de envio é o padrão do formulário). */}
        <button type="submit" name="acao" value="salvar" hidden tabIndex={-1} />

        <div className="grid gap-4 xl:grid-cols-2">
          {DIAS.map(({ weekday, nome }) => {
            const faixas = form.dias[weekday] ?? [];
            const erroDia = erros?.dias?.[weekday];
            const idDia = `${id}-dia-${weekday}`;
            return (
              <fieldset
                key={weekday}
                data-dia={weekday}
                aria-describedby={erroDia ? `${idDia}-erro` : undefined}
                className="m-0 flex min-w-0 flex-col gap-3 rounded-[18px] border border-(--color-border) bg-(--color-surface-raised) p-5"
              >
                <legend className="float-left mb-1 w-full font-body text-[1.625rem] leading-tight">
                  {maiuscula(nome)}
                </legend>
                <Erro id={`${idDia}-erro`}>{erroDia}</Erro>
                {faixas.length === 0 && (
                  <p className="m-0 font-ui text-[1.125rem] text-(--color-text-muted)">Fechado</p>
                )}
                {faixas.map((faixa, i) => {
                  const erro = erros?.faixas?.[`${weekday}-${i}`];
                  const idFaixa = `${idDia}-${i}`;
                  const descricao = erro ? `${idFaixa}-erro` : undefined;
                  return (
                    <div key={i} data-faixa="" className="flex flex-col gap-2">
                      <div className="flex flex-wrap items-end gap-3">
                        <div className="flex flex-col gap-1">
                          <label htmlFor={`${idFaixa}-inicio`} className={ROTULO}>
                            Início
                          </label>
                          <input
                            id={`${idFaixa}-inicio`}
                            type="time"
                            name={`faixa-${weekday}-${i}-inicio`}
                            defaultValue={faixa.inicio}
                            aria-invalid={erro ? true : undefined}
                            aria-describedby={descricao}
                            className={cx(CAMPO, borda(erro))}
                          />
                        </div>
                        <div className="flex flex-col gap-1">
                          <label htmlFor={`${idFaixa}-fim`} className={ROTULO}>
                            Fim
                          </label>
                          <input
                            id={`${idFaixa}-fim`}
                            type="time"
                            name={`faixa-${weekday}-${i}-fim`}
                            defaultValue={faixa.fim}
                            aria-invalid={erro ? true : undefined}
                            aria-describedby={descricao}
                            className={cx(CAMPO, borda(erro))}
                          />
                        </div>
                        <button
                          type="submit"
                          name="acao"
                          value={`remover:${weekday}:${i}`}
                          disabled={enviando}
                          aria-label={`Remover a faixa ${i + 1} de ${nome}`}
                          className={BOTAO}
                        >
                          Remover
                        </button>
                      </div>
                      <Erro id={`${idFaixa}-erro`}>{erro}</Erro>
                    </div>
                  );
                })}
                <button
                  type="submit"
                  name="acao"
                  value={`adicionar:${weekday}`}
                  disabled={enviando}
                  aria-label={`Adicionar faixa em ${nome}`}
                  className={cx(BOTAO, "self-start")}
                >
                  Adicionar faixa
                </button>
              </fieldset>
            );
          })}
        </div>

        <div className="flex flex-wrap items-start gap-6">
          <Campo
            id={`${id}-antecedencia`}
            rotulo="Antecedência mínima (horas)"
            nome="antecedencia"
            valor={form.antecedencia}
            erro={erros?.antecedencia}
          />
          <Campo
            id={`${id}-reagendar`}
            rotulo="Reagendar até (horas antes)"
            nome="reagendar"
            valor={form.reagendar}
            erro={erros?.reagendar}
          />
          <div className="flex flex-col gap-2">
            <label htmlFor={`${id}-intervalo`} className={ROTULO}>
              Intervalo entre horários
            </label>
            <select
              id={`${id}-intervalo`}
              name="intervalo"
              defaultValue={form.intervalo}
              aria-invalid={erros?.intervalo ? true : undefined}
              aria-describedby={erros?.intervalo ? `${id}-intervalo-erro` : undefined}
              className={cx(CAMPO, borda(erros?.intervalo))}
            >
              {INTERVALOS.map((minutos) => (
                <option key={minutos} value={String(minutos)}>
                  {minutos} minutos
                </option>
              ))}
            </select>
            <Erro id={`${id}-intervalo-erro`}>{erros?.intervalo}</Erro>
          </div>
        </div>

        <button
          type="submit"
          name="acao"
          value="salvar"
          disabled={enviando}
          className={cx(
            "inline-flex min-h-[54px] cursor-pointer items-center justify-center self-start rounded-pill bg-ouro px-[30px] font-ui text-[1.125rem] tracking-[0.12em] text-grafite uppercase hover:bg-ouro-luz disabled:cursor-wait disabled:opacity-70",
            FOCO,
          )}
        >
          Salvar disponibilidade
        </button>
      </form>
    </div>
  );
}

function Campo({
  id,
  rotulo,
  nome,
  valor,
  erro,
}: {
  id: string;
  rotulo: string;
  nome: string;
  valor: string;
  erro?: string;
}) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className={ROTULO}>
        {rotulo}
      </label>
      <input
        id={id}
        name={nome}
        type="number"
        inputMode="numeric"
        min={0}
        max={168}
        step={1}
        defaultValue={valor}
        aria-invalid={erro ? true : undefined}
        aria-describedby={erro ? `${id}-erro` : undefined}
        className={cx(CAMPO, "w-40", borda(erro))}
      />
      <Erro id={`${id}-erro`}>{erro}</Erro>
    </div>
  );
}
