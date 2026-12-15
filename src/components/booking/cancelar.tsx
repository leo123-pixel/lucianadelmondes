"use client";

import { type FormEvent, useEffect, useId, useRef, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { submitCancel } from "@/lib/booking/actions";
import { BOOKING_FIELDS } from "@/lib/booking/fields";
import type { LinkActionState, LinkAppointment } from "@/lib/booking/link";
import { AvisoPasso, TituloPasso } from "./opcao";
import { REAGENDAR_COPY, ResumoAgendamento, SemEmail } from "./reagendar";

export const CANCELAR_COPY = {
  atual: REAGENDAR_COPY.atual,
  cancelar: "Cancelar agendamento",
  pergunta: "Quer mesmo cancelar este agendamento?",
  sim: "Sim, cancelar",
  manter: "Manter agendamento",
  cancelado: "Agendamento cancelado",
  agendar: "Agendar outro horário",
} as const;

type CancelarProps = {
  /** O token do link, reenviado à Server Action. */
  token: string;
  appointment: LinkAppointment;
};

/**
 * Cancelar pelo link (BK-06, AC 3 e 4): o agendamento e "Cancelar agendamento"; nada vai
 * ao servidor antes de "Sim, cancelar". Cancelado, mostra "Agendamento cancelado" com o
 * link para `/agendar`.
 */
export function Cancelar({ token, appointment }: CancelarProps) {
  const id = useId();
  const [confirmando, setConfirmando] = useState(false);
  // Cancelado: se o e-mail do cancelamento saiu (Q41).
  const [cancelado, setCancelado] = useState<{ emailSent: boolean } | null>(null);
  const [mensagem, setMensagem] = useState<string | null>(null);
  // Link que deixou de valer no meio do caminho: só a mensagem, sem ação.
  const [encerrado, setEncerrado] = useState<string | null>(null);
  const [enviando, startTransition] = useTransition();

  // O foco segue a pergunta, ao abrir, e o título, ao cancelar.
  const raiz = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (cancelado) raiz.current?.querySelector<HTMLElement>("[data-titulo-passo]")?.focus();
  }, [cancelado]);
  const pergunta = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (confirmando) pergunta.current?.focus();
  }, [confirmando]);

  const enviar = (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault();
    const formData = new FormData(evento.currentTarget);
    setMensagem(null);
    startTransition(async () => {
      const estado: LinkActionState = await submitCancel({ status: "idle" }, formData);
      if (estado.status === "cancelled") {
        setCancelado({ emailSent: estado.emailSent });
      } else if (estado.status === "error") {
        setMensagem(estado.message);
      } else if (estado.status !== "idle" && estado.status !== "rescheduled") {
        setEncerrado(estado.message);
      }
    });
  };

  if (cancelado) {
    return (
      <div ref={raiz} className="flex flex-col items-start gap-6" data-agendamento="cancelado">
        <TituloPasso id={`${id}-cancelado`}>{CANCELAR_COPY.cancelado}</TituloPasso>
        {!cancelado.emailSent && <SemEmail />}
        <Button href="/agendar" variant="outline">
          {CANCELAR_COPY.agendar}
        </Button>
      </div>
    );
  }

  return (
    <div ref={raiz} className="flex flex-col gap-10" data-agendamento="cancelar">
      <section aria-labelledby={`${id}-atual`} className="flex flex-col gap-6">
        <TituloPasso id={`${id}-atual`}>{CANCELAR_COPY.atual}</TituloPasso>
        <ResumoAgendamento appointment={appointment} />
      </section>
      {encerrado ? (
        <AvisoPasso>{encerrado}</AvisoPasso>
      ) : confirmando ? (
        <form onSubmit={enviar} className="flex flex-col items-start gap-6">
          <input type="hidden" name={BOOKING_FIELDS.token} value={token} />
          <p
            ref={pergunta}
            tabIndex={-1}
            className="m-0 font-ui text-[1.125rem] text-(--color-text) outline-none"
          >
            {CANCELAR_COPY.pergunta}
          </p>
          {mensagem && <AvisoPasso>{mensagem}</AvisoPasso>}
          <div className="flex flex-wrap gap-4">
            <Button type="submit" disabled={enviando}>
              {CANCELAR_COPY.sim}
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={enviando}
              onClick={() => {
                setConfirmando(false);
                setMensagem(null);
              }}
            >
              {CANCELAR_COPY.manter}
            </Button>
          </div>
        </form>
      ) : (
        <div>
          <Button type="button" variant="outline" onClick={() => setConfirmando(true)}>
            {CANCELAR_COPY.cancelar}
          </Button>
        </div>
      )}
    </div>
  );
}
