"use client";

import { type FormEvent, useCallback, useEffect, useRef, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { modeloDoEndereco, registrarAgendamento } from "@/lib/analytics/conversoes";
import { submitBooking } from "@/lib/booking/actions";
import type { BookingState, BookingSummary } from "@/lib/booking/book";
import { BOOKING_FIELDS, TIPO_LANDING } from "@/lib/booking/fields";
import type { FreeDay } from "@/lib/booking/slots";
import type { BookingFieldErrors, PatientInput } from "@/lib/booking/validate";
import { UTM_KEYS } from "@/lib/leads/form";
import { Confirmacao } from "./confirmacao";
import { DadosStep } from "./dados-step";
import { type CargaHorarios, HorarioStep } from "./horario-step";
import { AvisoPasso } from "./opcao";

export const CARTAO_COPY = {
  titulo: "Escolha um horário",
  outrosDias: "Ver outros dias",
  semHorario: "Escolha um horário para continuar.",
  confirmar: "Confirmar agendamento",
} as const;

const DIAS_NO_CARTAO = 4;
const VAZIO: PatientInput = { name: "", whatsapp: "", email: "", consent: false };

type CartaoLandingProps = {
  /** Horários lidos no servidor; o cartão só busca de novo em "Tentar de novo". */
  carga: CargaHorarios;
  /** Nome e duração do tipo, de `appointment_types`. */
  tipoNome: string;
  duracao: number;
  endereco: string;
  whatsappHref: string;
  utm?: Record<string, string>;
};

/**
 * Cartão "Escolha um horário" da landing de avaliação (BK-05): os 4 próximos dias com
 * horário presencial, os horários do dia, os dados do passo 4 e a confirmação do passo 5
 * no próprio cartão. Sem horário no horizonte, só a mensagem com o WhatsApp.
 */
export function CartaoLanding({
  carga: cargaInicial,
  tipoNome,
  duracao,
  endereco,
  whatsappHref,
  utm = {},
}: CartaoLandingProps) {
  const [carga, setCarga] = useState<CargaHorarios>(cargaInicial);
  const [dia, setDia] = useState<string | null>(null);
  const [horario, setHorario] = useState<string | null>(null);
  const [semHorario, setSemHorario] = useState(false);
  const [aviso, setAviso] = useState<string | null>(null);
  const [dados, setDados] = useState<PatientInput>(VAZIO);
  const [erros, setErros] = useState<BookingFieldErrors>({});
  const [mensagem, setMensagem] = useState<string | null>(null);
  const [resumo, setResumo] = useState<BookingSummary | null>(null);
  const [enviando, startTransition] = useTransition();

  // Na confirmação, o foco vai ao título dela.
  const cartao = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (resumo) cartao.current?.querySelector<HTMLElement>("[data-titulo-passo]")?.focus();
  }, [resumo]);

  const pedido = useRef(0);
  const buscar = useCallback(async () => {
    const meu = ++pedido.current;
    setCarga({ status: "carregando" });
    let proxima: CargaHorarios;
    try {
      const resposta = await fetch(`/api/horarios?tipo=${TIPO_LANDING}`, { cache: "no-store" });
      if (!resposta.ok) throw new Error(String(resposta.status));
      proxima = { status: "pronto", days: ((await resposta.json()) as { days: FreeDay[] }).days };
    } catch {
      proxima = { status: "erro" };
    }
    if (meu === pedido.current) setCarga(proxima);
  }, []);

  const enviar = (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault();
    if (!horario) {
      setSemHorario(true);
      return;
    }
    const formData = new FormData(evento.currentTarget);
    setMensagem(null);
    startTransition(async () => {
      const estado: BookingState = await submitBooking({ status: "idle" }, formData);
      if (estado.status === "booked") {
        // Conversão só no sucesso (CV-01, AC 3 e 7).
        registrarAgendamento({ tipo: TIPO_LANDING, model: modeloDoEndereco(), utm });
        setResumo(estado.summary);
      } else if (estado.status === "invalid") {
        setErros(estado.errors);
      } else if (estado.status === "taken") {
        setErros({});
        setCarga({ status: "pronto", days: estado.days });
        setAviso(estado.message);
        setDia(null);
        setHorario(null);
      } else if (estado.status === "rate_limited" || estado.status === "error") {
        setMensagem(estado.message);
      }
    });
  };

  const temHorario = carga.status === "pronto" && carga.days.length > 0;

  return (
    <div
      ref={cartao}
      data-cartao-landing=""
      className="flex flex-col gap-6 rounded-[28px] border border-(--color-accent-text)/30 bg-(--color-surface-raised) p-6 shadow-[0_30px_60px_-30px_rgb(0_0_0/0.6)] sm:p-10"
    >
      {resumo ? (
        <Confirmacao
          tipo={tipoNome}
          modality={resumo.modality}
          startsAt={resumo.startsAt}
          email={resumo.email}
          emailSent={resumo.emailSent}
          endereco={endereco}
        />
      ) : (
        <>
          <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
            <h2 className="m-0 font-display text-[1.75rem] leading-tight font-normal text-(--color-text) uppercase md:text-[1.625rem]">
              {CARTAO_COPY.titulo}
            </h2>
            <p className="m-0 font-ui text-[0.8125rem] tracking-[0.16em] text-(--color-text-muted) uppercase">
              Avaliação · {duracao} min
            </p>
          </div>
          <HorarioStep
            titulo={null}
            grade
            maxDias={DIAS_NO_CARTAO}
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
          />
          {temHorario && (
            <>
              <Button href={`/agendar?tipo=${TIPO_LANDING}`} variant="link" className="self-start">
                {CARTAO_COPY.outrosDias}
              </Button>
              <form onSubmit={enviar} noValidate data-agendamento="formulario">
                <input type="hidden" name={BOOKING_FIELDS.type} value={TIPO_LANDING} />
                <input type="hidden" name={BOOKING_FIELDS.modality} value="presencial" />
                <input type="hidden" name={BOOKING_FIELDS.startsAt} value={horario ?? ""} />
                <input type="hidden" name={BOOKING_FIELDS.source} value="landing-avaliacao" />
                {UTM_KEYS.filter((key) => utm[key]).map((key) => (
                  <input key={key} type="hidden" name={key} value={utm[key]} />
                ))}
                <DadosStep
                  titulo={null}
                  valores={dados}
                  onMudar={setDados}
                  erros={erros}
                  acoes={
                    <>
                      {semHorario && <AvisoPasso>{CARTAO_COPY.semHorario}</AvisoPasso>}
                      {mensagem && <AvisoPasso>{mensagem}</AvisoPasso>}
                      <Button type="submit" disabled={enviando} className="w-full">
                        {CARTAO_COPY.confirmar}
                      </Button>
                    </>
                  }
                />
              </form>
            </>
          )}
        </>
      )}
    </div>
  );
}
