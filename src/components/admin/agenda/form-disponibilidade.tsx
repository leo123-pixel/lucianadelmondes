"use client";

import { type MouseEvent, useActionState, useEffect, useRef, useState } from "react";
import { SelectField, TextField } from "@/components/ui/field";
import {
  alterarFaixas,
  chaveDaFaixa,
  DIAS,
  type EstadoDisponibilidade,
  lerDisponibilidade,
  PASSOS,
  type Valores,
} from "@/lib/admin/agenda/disponibilidade";
import { Aviso } from "../aviso";
import { BotaoEnviar } from "../botao-enviar";
import { LINK } from "../estilos";

type Acao = (anterior: EstadoDisponibilidade, dados: FormData) => Promise<EstadoDisponibilidade>;

/**
 * As faixas de segunda a domingo e as três regras (AL-03, AC 2 a 4 e 8 a 11). "Adicionar
 * faixa" e "Remover" mudam o formulário na hora; sem JavaScript, são envios que o servidor
 * devolve com a faixa a mais ou a menos, sem gravar.
 */
export function FormDisponibilidade({
  acao,
  inicial,
}: {
  acao: Acao;
  inicial: EstadoDisponibilidade;
}) {
  const [estado, enviar] = useActionState(acao, inicial);
  const [edicao, setEdicao] = useState<{ versao: number; vez: number; valores: Valores } | null>(
    null,
  );
  const formRef = useRef<HTMLFormElement>(null);
  const focoRef = useRef<string | null>(null);

  // A edição vale até a próxima resposta do servidor.
  const atual = edicao?.versao === estado.versao ? edicao : null;
  const valores = atual?.valores ?? estado.valores;
  // Depois de mexer nas faixas, os índices mudam: os erros antigos apontariam a faixa errada.
  const erros = atual ? null : estado.erros;
  const vez = `${estado.versao}-${atual?.vez ?? 0}`;

  useEffect(() => {
    const alvo = focoRef.current;
    focoRef.current = null;
    if (alvo) formRef.current?.querySelector<HTMLElement>(alvo)?.focus();
  }, [vez]);

  useEffect(() => {
    if (estado.erros) formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [estado]);

  function mudarFaixas(evento: MouseEvent<HTMLButtonElement>, dia: number) {
    if (!formRef.current) return;
    evento.preventDefault();
    const intencao = evento.currentTarget.value;
    const novos = alterarFaixas(lerDisponibilidade(new FormData(formRef.current)), intencao);
    focoRef.current = intencao.startsWith("adicionar")
      ? `[data-faixa="${chaveDaFaixa(dia, novos.faixas[dia].length - 1)}"] input`
      : `[value="adicionar-${dia}"]`;
    setEdicao({ versao: estado.versao, vez: (atual?.vez ?? 0) + 1, valores: novos });
  }

  return (
    <form ref={formRef} action={enviar} noValidate className="grid max-w-[47.5rem] gap-6">
      {/* Enter num campo usa o primeiro botão do formulário: que seja o de salvar. */}
      <button type="submit" tabIndex={-1} aria-hidden="true" className="sr-only">
        Salvar disponibilidade
      </button>
      {estado.falha && <Aviso erro>{estado.falha}</Aviso>}

      <div key={vez} className="grid gap-6">
        {DIAS.map(({ dia, nome, artigo }) => {
          const faixas = valores.faixas[dia] ?? [];
          const erroDoDia = erros?.dias[dia];
          return (
            <fieldset
              key={dia}
              aria-describedby={erroDoDia ? `erro-dia-${dia}` : undefined}
              className="m-0 grid min-w-0 gap-4 rounded-card border border-(--color-border) bg-(--color-surface-raised) p-5"
            >
              <legend className="float-left font-ui text-[1.25rem] font-medium">{nome}</legend>
              {faixas.length === 0 && (
                <p className="m-0 font-ui text-[1.125rem]">Fechado, sem horários no site.</p>
              )}
              {faixas.map((faixa, i) => {
                const chave = chaveDaFaixa(dia, i);
                return (
                  <div
                    key={chave}
                    role="group"
                    aria-label={`Faixa ${i + 1} de ${artigo}`}
                    data-faixa={chave}
                    className="grid items-start gap-x-4 gap-y-2 sm:grid-cols-[1fr_1fr_auto]"
                  >
                    <TextField
                      label="Início"
                      name={`inicio-${dia}`}
                      type="time"
                      defaultValue={faixa.inicio}
                    />
                    <TextField
                      label="Fim"
                      name={`fim-${dia}`}
                      type="time"
                      defaultValue={faixa.fim}
                      error={erros?.faixas[chave]}
                    />
                    <button
                      type="submit"
                      name="intencao"
                      value={`remover-${dia}-${i}`}
                      aria-label={`Remover faixa ${i + 1} de ${artigo}`}
                      onClick={(evento) => mudarFaixas(evento, dia)}
                      className={`${LINK} cursor-pointer justify-self-start sm:mt-8`}
                    >
                      Remover
                    </button>
                  </div>
                );
              })}
              {erroDoDia && (
                <p
                  id={`erro-dia-${dia}`}
                  role="alert"
                  className="m-0 font-ui text-[1.125rem] text-accent"
                >
                  <span className="font-medium">Atenção:</span> {erroDoDia}
                </p>
              )}
              <button
                type="submit"
                name="intencao"
                value={`adicionar-${dia}`}
                aria-label={`Adicionar faixa em ${artigo}`}
                onClick={(evento) => mudarFaixas(evento, dia)}
                className={`${LINK} cursor-pointer justify-self-start`}
              >
                Adicionar faixa
              </button>
            </fieldset>
          );
        })}

        <div className="grid items-start gap-5 rounded-card border border-(--color-border) bg-(--color-surface-raised) p-5">
          <TextField
            label="Antecedência mínima (horas)"
            name="antecedencia"
            type="number"
            min={0}
            max={168}
            step={1}
            defaultValue={valores.antecedencia}
            error={erros?.antecedencia}
          />
          <TextField
            label="Reagendar até (horas antes)"
            name="prazo"
            type="number"
            min={0}
            max={168}
            step={1}
            defaultValue={valores.prazo}
            error={erros?.prazo}
          />
          <SelectField
            label="Intervalo entre horários"
            name="passo"
            defaultValue={valores.passo}
            error={erros?.passo}
            options={PASSOS.map((p) => ({ value: String(p), label: `${p} minutos` }))}
          />
        </div>
      </div>
      <BotaoEnviar>Salvar disponibilidade</BotaoEnviar>
    </form>
  );
}
