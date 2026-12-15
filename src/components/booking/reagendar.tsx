"use client";

import {
  type FormEvent,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  useTransition,
} from "react";
import { Button } from "@/components/ui/button";
import { submitReschedule } from "@/lib/booking/actions";
import { BOOKING_FIELDS } from "@/lib/booking/fields";
import type { LinkActionState, LinkAppointment } from "@/lib/booking/link";
import type { FreeDay } from "@/lib/booking/slots";
import { formatLongDateTime } from "@/lib/booking/timezone";
import { CONFIRMACAO_COPY } from "./confirmacao";
import { type CargaHorarios, HorarioStep } from "./horario-step";
import { AvisoPasso, TituloPasso } from "./opcao";

export const REAGENDAR_COPY = {
  atual: "Seu agendamento",
  novo: "Novo dia e horário",
  semHorario: "Escolha um horário para continuar.",
  confirmar: "Confirmar novo horário",
  alterado: "Horário alterado",
  /** Acrescentada quando o e-mail com o horário novo não saiu (Q41). */
  semEmail: "Não conseguimos enviar o e-mail agora. A clínica confirma pelo WhatsApp.",
} as const;

/** A frase de Q41 sob "Horário alterado" e "Agendamento cancelado" (NT-04 AC 4). */
export function SemEmail() {
  return (
    <p className="m-0 font-ui text-[1.125rem] text-(--color-text)">{REAGENDAR_COPY.semEmail}</p>
  );
}

const termo = "font-ui text-ui tracking-[0.2em] text-(--color-text-muted) uppercase";
const valor = "m-0 font-body text-[1.625rem] text-(--color-text)";

/** Tipo, modalidade e data por extenso; nunca nome, WhatsApp ou e-mail (BK-06, AC 9). */
export function ResumoAgendamento({ appointment }: { appointment: LinkAppointment }) {
  return (
    <dl className="m-0 flex flex-col gap-4">
      <div>
        <dt className={termo}>Atendimento</dt>
        <dd className={valor}>{appointment.typeName}</dd>
      </div>
      <div>
        <dt className={termo}>Modalidade</dt>
        <dd className={valor}>
          {appointment.modality === "presencial"
            ? CONFIRMACAO_COPY.presencial
            : CONFIRMACAO_COPY.teleconsulta}
        </dd>
      </div>
      <div>
        <dt className={termo}>Data e horário</dt>
        <dd className={valor}>{formatLongDateTime(appointment.startsAt)}</dd>
      </div>
    </dl>
  );
}

type ReagendarProps = {
  /** O token do link, reenviado à Server Action. */
  token: string;
  appointment: LinkAppointment;
  /** Horários do mesmo tipo, lidos no servidor; "Tentar de novo" busca outra vez. */
  carga: CargaHorarios;
  whatsappHref: string;
};

/**
 * Reagendar pelo link (BK-06, AC 1, 2 e 8): o agendamento atual, os horários livres do
 * mesmo tipo como no passo 3 e "Confirmar novo horário". Horário tomado no meio do
 * caminho mantém o antigo e mostra o aviso com os horários novos.
 */
export function Reagendar({
  token,
  appointment,
  carga: cargaInicial,
  whatsappHref,
}: ReagendarProps) {
  const id = useId();
  const [carga, setCarga] = useState<CargaHorarios>(cargaInicial);
  const [dia, setDia] = useState<string | null>(null);
  const [horario, setHorario] = useState<string | null>(null);
  const [semHorario, setSemHorario] = useState(false);
  const [aviso, setAviso] = useState<string | null>(null);
  const [mensagem, setMensagem] = useState<string | null>(null);
  // Link que deixou de valer no meio do caminho: só a mensagem, sem ação.
  const [encerrado, setEncerrado] = useState<string | null>(null);
  const [novo, setNovo] = useState<{ startsAt: string; emailSent: boolean } | null>(null);
  const [enviando, startTransition] = useTransition();

  const raiz = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (novo) raiz.current?.querySelector<HTMLElement>("[data-titulo-passo]")?.focus();
  }, [novo]);

  const pedido = useRef(0);
  const buscar = useCallback(async () => {
    const meu = ++pedido.current;
    setCarga({ status: "carregando" });
    let proxima: CargaHorarios;
    try {
      const resposta = await fetch(
        `/api/horarios?tipo=${encodeURIComponent(appointment.typeSlug)}`,
        { cache: "no-store" },
      );
      if (!resposta.ok) throw new Error(String(resposta.status));
      proxima = { status: "pronto", days: ((await resposta.json()) as { days: FreeDay[] }).days };
    } catch {
      proxima = { status: "erro" };
    }
    if (meu === pedido.current) setCarga(proxima);
  }, [appointment.typeSlug]);

  const enviar = (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault();
    if (!horario) {
      setSemHorario(true);
      return;
    }
    const formData = new FormData(evento.currentTarget);
    setMensagem(null);
    startTransition(async () => {
      const estado: LinkActionState = await submitReschedule({ status: "idle" }, formData);
      if (estado.status === "rescheduled") {
        setNovo({ startsAt: estado.startsAt, emailSent: estado.emailSent });
      } else if (estado.status === "taken") {
        setCarga({ status: "pronto", days: estado.days });
        setAviso(estado.message);
        setDia(null);
        setHorario(null);
      } else if (estado.status === "error") {
        setMensagem(estado.message);
      } else if (estado.status !== "idle" && estado.status !== "cancelled") {
        setEncerrado(estado.message);
      }
    });
  };

  if (novo) {
    return (
      <div ref={raiz} className="flex flex-col gap-6" data-agendamento="reagendado">
        <TituloPasso id={`${id}-alterado`}>{REAGENDAR_COPY.alterado}</TituloPasso>
        <ResumoAgendamento appointment={{ ...appointment, startsAt: novo.startsAt }} />
        {!novo.emailSent && <SemEmail />}
      </div>
    );
  }

  return (
    <div ref={raiz} className="flex flex-col gap-10" data-agendamento="reagendar">
      <section aria-labelledby={`${id}-atual`} className="flex flex-col gap-6">
        <TituloPasso id={`${id}-atual`}>{REAGENDAR_COPY.atual}</TituloPasso>
        <ResumoAgendamento appointment={appointment} />
      </section>
      {encerrado ? (
        <AvisoPasso>{encerrado}</AvisoPasso>
      ) : (
        <form onSubmit={enviar} noValidate>
          <input type="hidden" name={BOOKING_FIELDS.token} value={token} />
          <input type="hidden" name={BOOKING_FIELDS.startsAt} value={horario ?? ""} />
          <HorarioStep
            titulo={REAGENDAR_COPY.novo}
            carga={carga}
            dia={dia}
            horario={horario}
            onDia={setDia}
            onHorario={(t) => {
              setSemHorario(false);
              setAviso(null);
              setHorario(t);
            }}
            onTentarDeNovo={() => void buscar()}
            whatsappHref={whatsappHref}
            aviso={aviso}
            acoes={
              carga.status === "pronto" &&
              carga.days.length > 0 && (
                <div className="flex flex-col items-start gap-4">
                  {semHorario && <AvisoPasso>{REAGENDAR_COPY.semHorario}</AvisoPasso>}
                  {mensagem && <AvisoPasso>{mensagem}</AvisoPasso>}
                  <Button type="submit" disabled={enviando}>
                    {REAGENDAR_COPY.confirmar}
                  </Button>
                </div>
              )
            }
          />
        </form>
      )}
    </div>
  );
}
