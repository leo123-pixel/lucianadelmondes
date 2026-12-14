"use client";

import { type ReactNode, useId } from "react";
import { Button } from "@/components/ui/button";
import { AGENDA_UNAVAILABLE_MESSAGE } from "@/lib/booking/free-times";
import type { FreeDay } from "@/lib/booking/slots";
import { formatDayChip, formatTime } from "@/lib/booking/timezone";
import { cx } from "@/lib/cx";
import { AvisoPasso, TituloPasso } from "./opcao";

export const HORARIO_COPY = {
  titulo: "Dia e horário",
  carregando: "Carregando os horários livres.",
  vazio:
    "No momento não há horários livres para este atendimento. Fale com a clínica pelo WhatsApp.",
  erro: AGENDA_UNAVAILABLE_MESSAGE,
  tentarDeNovo: "Tentar de novo",
  whatsapp: "Falar no WhatsApp",
  dias: "Dias com horário livre",
} as const;

/** O que a busca de `/api/horarios` deu. */
export type CargaHorarios =
  { status: "carregando" } | { status: "erro" } | { status: "pronto"; days: FreeDay[] };

type HorarioStepProps = {
  carga: CargaHorarios;
  /** Dia escolhido (`YYYY-MM-DD`); sem ele, o primeiro dia livre. */
  dia: string | null;
  /** Instante escolhido (ISO, UTC). */
  horario: string | null;
  onDia: (dia: string) => void;
  onHorario: (instante: string) => void;
  onTentarDeNovo: () => void;
  /** Link do WhatsApp com a mensagem da página. */
  whatsappHref: string;
  /** Aviso acima dos dias, como o de horário tomado. */
  aviso?: string | null;
  /** Quantos dias mostrar; a landing mostra 4. */
  maxDias?: number;
  /** Título do passo; o reagendar usa o seu e a landing nenhum (`null`), com o cabeçalho do cartão. */
  titulo?: ReactNode | null;
  /** Dias e horários em grade de colunas iguais, como no cartão da landing. */
  grade?: boolean;
  /** Botões do pé, como Voltar e Continuar. */
  acoes?: ReactNode;
};

const chip =
  "flex min-h-11 min-w-11 flex-col items-center justify-center rounded-[14px] border font-ui transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-accent-text)";
const escolhido = "border-(--color-accent-text) bg-(--color-surface-featured) text-(--color-text)";
const horaEscolhida = "border-ouro bg-ouro text-grafite";
const livre =
  "border-(--color-border) text-(--color-text-muted) hover:border-(--color-accent-text)/60";

/**
 * Passo 3 (BK-03, AC 6, 13 e 14): os dias livres como botões (dia da semana e dia) e os
 * horários do dia escolhido no relógio de Campo Grande, em qualquer fuso do navegador.
 */
export function HorarioStep({
  carga,
  dia,
  horario,
  onDia,
  onHorario,
  onTentarDeNovo,
  whatsappHref,
  aviso,
  maxDias,
  titulo = HORARIO_COPY.titulo,
  grade = false,
  acoes,
}: HorarioStepProps) {
  const id = useId();
  const whatsapp = (
    <Button href={whatsappHref} variant="outline" target="_blank" rel="noopener noreferrer">
      {HORARIO_COPY.whatsapp}
    </Button>
  );

  let corpo: ReactNode;
  if (carga.status === "carregando") {
    corpo = (
      <p className="m-0 font-ui text-[1.125rem] text-(--color-text-muted)">
        {HORARIO_COPY.carregando}
      </p>
    );
  } else if (carga.status === "erro") {
    corpo = (
      <div className="flex flex-col gap-4">
        <AvisoPasso>{HORARIO_COPY.erro}</AvisoPasso>
        <div className="flex flex-wrap gap-4">
          <Button type="button" onClick={onTentarDeNovo}>
            {HORARIO_COPY.tentarDeNovo}
          </Button>
          {whatsapp}
        </div>
      </div>
    );
  } else if (carga.days.length === 0) {
    corpo = (
      <div className="flex flex-col gap-4">
        <p className="m-0 font-ui text-[1.125rem] text-(--color-text)">{HORARIO_COPY.vazio}</p>
        <div>{whatsapp}</div>
      </div>
    );
  } else {
    const dias = maxDias ? carga.days.slice(0, maxDias) : carga.days;
    const atual = dias.find((d) => d.date === dia) ?? dias[0];
    const rotuloDia = atual ? formatDayChip(atual.date).label : "";
    corpo = (
      <div className="flex flex-col gap-6">
        <div
          role="group"
          aria-label={HORARIO_COPY.dias}
          className={grade ? "grid grid-cols-4 gap-2.5 sm:gap-3" : "flex flex-wrap gap-3"}
        >
          {dias.map((d) => {
            const c = formatDayChip(d.date);
            const marcado = d.date === atual?.date;
            return (
              <button
                key={d.date}
                type="button"
                aria-pressed={marcado}
                // O nome começa pelo texto visível (WCAG 2.5.3) e segue com a data por extenso.
                aria-label={`${c.weekday.toLowerCase()} ${c.day}, ${c.label}`}
                onClick={() => onDia(d.date)}
                className={cx(
                  chip,
                  grade ? "py-3" : "w-[4.25rem] py-2",
                  marcado ? escolhido : livre,
                )}
              >
                <span aria-hidden="true" className="text-[0.75rem] tracking-[0.2em]">
                  {c.weekday}
                </span>
                {/* O espaço separa "TER" e "14" no texto visível que o nome acessível repete. */}{" "}
                <span
                  aria-hidden="true"
                  className={cx(
                    // Na grade do cartão da landing, o número vem em Jost, como na captura.
                    grade
                      ? "font-ui text-[1.375rem] leading-none"
                      : "font-body text-[1.5rem] leading-none",
                    marcado ? "text-(--color-accent-text)" : "text-(--color-text)",
                  )}
                >
                  {c.day}
                </span>
              </button>
            );
          })}
        </div>
        {atual && (
          <div
            role="group"
            aria-label={`Horários de ${rotuloDia}`}
            className={grade ? "grid grid-cols-3 gap-2.5 sm:gap-3" : "flex flex-wrap gap-3"}
          >
            {atual.times.map((t) => {
              const marcado = t === horario;
              return (
                <button
                  key={t}
                  type="button"
                  aria-pressed={marcado}
                  onClick={() => onHorario(t)}
                  className={cx(
                    chip,
                    "px-5 text-[1.125rem]",
                    !grade && "tracking-[0.08em]",
                    marcado ? horaEscolhida : livre,
                  )}
                >
                  {formatTime(t)}
                </button>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {titulo !== null && <TituloPasso id={`${id}-titulo`}>{titulo}</TituloPasso>}
      {aviso && <AvisoPasso>{aviso}</AvisoPasso>}
      <div aria-live="polite" aria-busy={carga.status === "carregando"}>
        {corpo}
      </div>
      {acoes}
    </div>
  );
}
