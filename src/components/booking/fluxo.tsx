"use client";

import {
  type FormEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
  useTransition,
} from "react";
import { Button } from "@/components/ui/button";
import { registrarAgendamento } from "@/lib/analytics/conversoes";
import { submitBooking } from "@/lib/booking/actions";
import type { BookingSource, BookingState, BookingSummary, Modality } from "@/lib/booking/book";
import { BOOKING_FIELDS } from "@/lib/booking/fields";
import type { FreeDay } from "@/lib/booking/slots";
import type { BookingFieldErrors, PatientInput } from "@/lib/booking/validate";
import { UTM_KEYS } from "@/lib/leads/form";
import { Confirmacao } from "./confirmacao";
import { DadosStep } from "./dados-step";
import { type CargaHorarios, HorarioStep } from "./horario-step";
import { ModalidadeStep } from "./modalidade-step";
import { AvisoPasso } from "./opcao";
import { Passos } from "./passos";
import { type TipoOpcao, TipoStep } from "./tipo-step";

export type FluxoTipo = TipoOpcao & { allowsPresential: boolean; allowsTeleconsult: boolean };

export const FLUXO_COPY = {
  semHorario: "Escolha um horário para continuar.",
  confirmar: "Confirmar agendamento",
} as const;

type FluxoProps = {
  tipos: FluxoTipo[];
  /** `?tipo=` do endereço, se for de um tipo online. */
  tipoInicial?: string | null;
  endereco: string;
  whatsappHref: string;
  /** `?modelo=` do endereço. */
  modelo?: string;
  utm?: Record<string, string>;
  source?: BookingSource;
  /** Texto à esquerda, acima da lista de passos. */
  intro?: ReactNode;
};

const VAZIO: PatientInput = { name: "", whatsapp: "", email: "", consent: false };

/** A única modalidade do tipo, quando ele só aceita uma. */
function modalidadeUnica(tipo: FluxoTipo): Modality | null {
  if (tipo.allowsPresential && !tipo.allowsTeleconsult) return "presencial";
  if (tipo.allowsTeleconsult && !tipo.allowsPresential) return "teleconsulta";
  return null;
}

/**
 * Agendamento em 5 passos (BK-03, BK-04): tipo, modalidade (pulada quando o tipo aceita
 * uma só), dia e horário de `/api/horarios`, dados e confirmação. Voltar mantém as
 * escolhas; trocar o tipo limpa modalidade e horário; o foco vai ao título do passo novo.
 * Horário tomado volta ao passo 3 com os horários novos e os dados guardados.
 */
export function Fluxo({
  tipos,
  tipoInicial = null,
  endereco,
  whatsappHref,
  modelo = "",
  utm = {},
  source = "agendar",
  intro,
}: FluxoProps) {
  const [passo, setPasso] = useState(1);
  const [tipoSlug, setTipoSlug] = useState<string | null>(
    tipos.some((t) => t.slug === tipoInicial) ? tipoInicial : null,
  );
  const [modalidade, setModalidade] = useState<Modality | null>(null);
  const [dia, setDia] = useState<string | null>(null);
  const [horario, setHorario] = useState<string | null>(null);
  const [semHorario, setSemHorario] = useState(false);
  const [carga, setCarga] = useState<{ tipo: string; carga: CargaHorarios } | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const [dados, setDados] = useState<PatientInput>(VAZIO);
  const [erros, setErros] = useState<BookingFieldErrors>({});
  const [mensagem, setMensagem] = useState<string | null>(null);
  const [resumo, setResumo] = useState<BookingSummary | null>(null);
  const [enviando, startTransition] = useTransition();

  const tipo = tipos.find((t) => t.slug === tipoSlug) ?? null;
  const pulouModalidade = tipo ? modalidadeUnica(tipo) !== null : false;

  // O foco vai ao título do passo novo, nunca ao abrir a página.
  const cartao = useRef<HTMLDivElement>(null);
  const primeiro = useRef(true);
  useEffect(() => {
    if (primeiro.current) {
      primeiro.current = false;
      return;
    }
    cartao.current?.querySelector<HTMLElement>("[data-titulo-passo]")?.focus();
  }, [passo]);

  const pedido = useRef(0);
  const buscar = useCallback(async (slug: string) => {
    const meu = ++pedido.current;
    setCarga({ tipo: slug, carga: { status: "carregando" } });
    let proxima: CargaHorarios;
    try {
      const resposta = await fetch(`/api/horarios?tipo=${encodeURIComponent(slug)}`, {
        cache: "no-store",
      });
      if (!resposta.ok) throw new Error(String(resposta.status));
      const corpo = (await resposta.json()) as { days: FreeDay[] };
      proxima = { status: "pronto", days: corpo.days };
    } catch {
      proxima = { status: "erro" };
    }
    if (meu === pedido.current) setCarga({ tipo: slug, carga: proxima });
  }, []);

  const irPara = (n: number) => {
    setPasso(n);
    if (n === 3 && tipoSlug && (carga?.tipo !== tipoSlug || carga.carga.status === "erro")) {
      void buscar(tipoSlug);
    }
  };

  const escolherTipo = (slug: string) => {
    if (slug !== tipoSlug) {
      setModalidade(null);
      setDia(null);
      setHorario(null);
      setAviso(null);
    }
    setTipoSlug(slug);
  };

  const continuarTipo = () => {
    if (!tipo) return;
    const unica = modalidadeUnica(tipo);
    if (unica) {
      setModalidade(unica);
      irPara(3);
    } else {
      irPara(2);
    }
  };

  const enviar = (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault();
    const formData = new FormData(evento.currentTarget);
    setMensagem(null);
    startTransition(async () => {
      const estado: BookingState = await submitBooking({ status: "idle" }, formData);
      if (estado.status === "booked") {
        // Conversão só no sucesso (CV-01, AC 3 e 7).
        registrarAgendamento({ tipo: tipoSlug ?? "", model: modelo, utm });
        setErros({});
        setResumo(estado.summary);
        setPasso(5);
      } else if (estado.status === "invalid") {
        setErros(estado.errors);
      } else if (estado.status === "taken") {
        setErros({});
        setCarga({ tipo: tipoSlug ?? "", carga: { status: "pronto", days: estado.days } });
        setAviso(estado.message);
        setDia(null);
        setHorario(null);
        setPasso(3);
      } else if (estado.status === "rate_limited" || estado.status === "error") {
        setMensagem(estado.message);
      }
    });
  };

  let conteudo: ReactNode;
  if (passo === 1) {
    conteudo = (
      <TipoStep
        tipos={tipos}
        escolhido={tipoSlug}
        onEscolher={escolherTipo}
        onContinuar={continuarTipo}
      />
    );
  } else if (passo === 2) {
    conteudo = (
      <ModalidadeStep
        endereco={endereco}
        escolhida={modalidade}
        onEscolher={setModalidade}
        onVoltar={() => irPara(1)}
        onContinuar={() => irPara(3)}
      />
    );
  } else if (passo === 3) {
    conteudo = (
      <HorarioStep
        carga={carga?.tipo === tipoSlug ? carga.carga : { status: "carregando" }}
        dia={dia}
        horario={horario}
        onDia={setDia}
        onHorario={(t) => {
          setSemHorario(false);
          setHorario(t);
        }}
        onTentarDeNovo={() => tipoSlug && void buscar(tipoSlug)}
        whatsappHref={whatsappHref}
        aviso={aviso}
        acoes={
          <>
            {semHorario && <AvisoPasso>{FLUXO_COPY.semHorario}</AvisoPasso>}
            <div className="flex flex-wrap items-center justify-between gap-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => irPara(pulouModalidade ? 1 : 2)}
              >
                Voltar
              </Button>
              <Button
                type="button"
                onClick={() => {
                  if (horario) {
                    setAviso(null);
                    irPara(4);
                  } else setSemHorario(true);
                }}
              >
                Continuar
              </Button>
            </div>
          </>
        }
      />
    );
  } else if (passo === 4) {
    conteudo = (
      <form onSubmit={enviar} noValidate data-agendamento="formulario">
        <input type="hidden" name={BOOKING_FIELDS.type} value={tipoSlug ?? ""} />
        <input type="hidden" name={BOOKING_FIELDS.modality} value={modalidade ?? ""} />
        <input type="hidden" name={BOOKING_FIELDS.startsAt} value={horario ?? ""} />
        <input type="hidden" name={BOOKING_FIELDS.model} value={modelo} />
        <input type="hidden" name={BOOKING_FIELDS.source} value={source} />
        {UTM_KEYS.filter((key) => utm[key]).map((key) => (
          <input key={key} type="hidden" name={key} value={utm[key]} />
        ))}
        <DadosStep
          valores={dados}
          onMudar={setDados}
          erros={erros}
          acoes={
            <>
              {mensagem && <AvisoPasso>{mensagem}</AvisoPasso>}
              <div className="flex flex-wrap items-center justify-between gap-4">
                <Button type="button" variant="outline" onClick={() => irPara(3)}>
                  Voltar
                </Button>
                <Button type="submit" disabled={enviando}>
                  {FLUXO_COPY.confirmar}
                </Button>
              </div>
            </>
          }
        />
      </form>
    );
  } else if (resumo && tipo) {
    conteudo = (
      <Confirmacao
        tipo={tipo.name}
        modality={resumo.modality}
        startsAt={resumo.startsAt}
        email={resumo.email}
        emailSent={resumo.emailSent}
        endereco={endereco}
      />
    );
  }

  return (
    <div className="grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,33rem)] lg:gap-20">
      <div className="flex flex-col gap-10">
        {intro}
        <Passos atual={passo} />
      </div>
      <div
        ref={cartao}
        className="flex flex-col gap-8 self-start rounded-[28px] border border-(--color-accent-text)/30 bg-(--color-surface-raised) p-6 shadow-[0_30px_60px_-30px_rgb(0_0_0/0.6)] sm:p-11"
      >
        <div aria-hidden="true" className="h-px w-full bg-(--color-border)">
          <div
            className="h-px bg-(--color-accent-text)"
            style={{ width: `${(passo / 5) * 100}%` }}
          />
        </div>
        {conteudo}
      </div>
    </div>
  );
}
