import type { ReactNode } from "react";
import type { PublicSettings } from "@/content/site";
import type { Modality } from "@/lib/booking/book";
import { formatLongDateTime } from "@/lib/booking/timezone";
import { CORES, Moldura, Paragrafo, Titulo } from "./moldura";
import type { EmailPronto } from "./paciente";
import { renderEmail } from "./render";

export const CLINICA_COPY = {
  novoAgendamento: "Novo agendamento",
  remarcado: "Agendamento remarcado",
  canceladoPeloPaciente: "Agendamento cancelado pelo paciente",
  novoInteresse: "Novo interesse",
  semModelo: "sem modelo escolhido",
  naoEnviado: "O e-mail ao paciente não foi enviado.",
  semUtm: "sem UTM",
} as const;

function Dado({ termo, children }: { termo: string; children: ReactNode }) {
  return (
    <Paragrafo style={{ margin: "0 0 8px" }}>
      <span style={{ color: CORES.grafiteMedio }}>{`${termo}: `}</span>
      {children}
    </Paragrafo>
  );
}

function utmTexto(utm: Record<string, string>): string {
  const pares = Object.entries(utm).map(([chave, valor]) => `${chave}=${valor}`);
  return pares.length > 0 ? pares.join(", ") : CLINICA_COPY.semUtm;
}

function modalidade(modality: Modality): string {
  return modality === "presencial" ? "Presencial" : "Teleconsulta";
}

/** A linha de Q41, só quando o e-mail ao paciente não saiu (NT-05 AC 5). */
function NaoEnviado({ patientEmailSent }: { patientEmailSent: boolean }) {
  if (patientEmailSent) return null;
  return <Paragrafo style={{ fontWeight: 700 }}>{CLINICA_COPY.naoEnviado}</Paragrafo>;
}

async function montar(
  settings: PublicSettings,
  subject: string,
  conteudo: ReactNode,
): Promise<EmailPronto> {
  const { html, text } = await renderEmail(
    <Moldura settings={settings} preview={subject}>
      {conteudo}
    </Moldura>,
  );
  return { subject, html, text };
}

export type AvisoAgendamentoData = {
  typeName: string;
  modality: Modality;
  startsAt: string;
  name: string;
  whatsapp: string;
  email: string;
  source: string;
  utm: Record<string, string>;
  interestModelName: string | null;
  patientEmailSent: boolean;
};

/** Novo agendamento pelo site (NT-05 AC 1). O assunto não tem dado pessoal (AC 7). */
export function avisoAgendamento(data: AvisoAgendamentoData, settings: PublicSettings) {
  const quando = formatLongDateTime(data.startsAt);
  return montar(
    settings,
    `${CLINICA_COPY.novoAgendamento}: ${data.typeName}, ${quando}`,
    <>
      <Titulo>{CLINICA_COPY.novoAgendamento}</Titulo>
      <NaoEnviado patientEmailSent={data.patientEmailSent} />
      <Dado termo="Atendimento">{data.typeName}</Dado>
      <Dado termo="Data e horário">{quando}</Dado>
      <Dado termo="Modalidade">{modalidade(data.modality)}</Dado>
      <Dado termo="Nome">{data.name}</Dado>
      <Dado termo="WhatsApp">{data.whatsapp}</Dado>
      <Dado termo="E-mail">{data.email}</Dado>
      <Dado termo="Origem">{data.source}</Dado>
      <Dado termo="UTM">{utmTexto(data.utm)}</Dado>
      {data.interestModelName ? (
        <Dado termo="Modelo de interesse">{data.interestModelName}</Dado>
      ) : null}
    </>,
  );
}

export type AvisoReagendamentoData = {
  typeName: string;
  previousStartsAt: string;
  startsAt: string;
  name: string;
  whatsapp: string;
  patientEmailSent: boolean;
};

/** Reagendamento pelo link (NT-05 AC 2). */
export function avisoReagendamento(data: AvisoReagendamentoData, settings: PublicSettings) {
  const quando = formatLongDateTime(data.startsAt);
  return montar(
    settings,
    `${CLINICA_COPY.remarcado}: ${data.typeName}, ${quando}`,
    <>
      <Titulo>{CLINICA_COPY.remarcado}</Titulo>
      <NaoEnviado patientEmailSent={data.patientEmailSent} />
      <Dado termo="Atendimento">{data.typeName}</Dado>
      <Dado termo="Horário anterior">{formatLongDateTime(data.previousStartsAt)}</Dado>
      <Dado termo="Novo horário">{quando}</Dado>
      <Dado termo="Nome">{data.name}</Dado>
      <Dado termo="WhatsApp">{data.whatsapp}</Dado>
    </>,
  );
}

export type AvisoCancelamentoData = {
  typeName: string;
  startsAt: string;
  name: string;
  whatsapp: string;
  patientEmailSent: boolean;
};

/** Cancelamento pelo link (NT-05 AC 3). */
export function avisoCancelamento(data: AvisoCancelamentoData, settings: PublicSettings) {
  const quando = formatLongDateTime(data.startsAt);
  return montar(
    settings,
    `${CLINICA_COPY.canceladoPeloPaciente}: ${data.typeName}, ${quando}`,
    <>
      <Titulo>{CLINICA_COPY.canceladoPeloPaciente}</Titulo>
      <NaoEnviado patientEmailSent={data.patientEmailSent} />
      <Dado termo="Atendimento">{data.typeName}</Dado>
      <Dado termo="Data e horário">{quando}</Dado>
      <Dado termo="Nome">{data.name}</Dado>
      <Dado termo="WhatsApp">{data.whatsapp}</Dado>
    </>,
  );
}

export type AvisoLeadData = {
  name: string;
  whatsapp: string;
  modelName: string | null;
  source: string;
  pagePath: string | null;
  utm: Record<string, string>;
  /** Quando o lead foi gravado (ISO, UTC). */
  createdAt: string;
};

/** Novo lead (NT-05 AC 4); sem modelo, "sem modelo escolhido" (AD-035). */
export function avisoLead(data: AvisoLeadData, settings: PublicSettings) {
  const modelo = data.modelName ?? CLINICA_COPY.semModelo;
  return montar(
    settings,
    `${CLINICA_COPY.novoInteresse}: ${modelo}`,
    <>
      <Titulo>{CLINICA_COPY.novoInteresse}</Titulo>
      <Dado termo="Nome">{data.name}</Dado>
      <Dado termo="WhatsApp">{data.whatsapp}</Dado>
      <Dado termo="Modelo">{modelo}</Dado>
      <Dado termo="Origem">{data.source}</Dado>
      <Dado termo="Página">{data.pagePath ?? "-"}</Dado>
      <Dado termo="UTM">{utmTexto(data.utm)}</Dado>
      <Dado termo="Data e horário">{formatLongDateTime(data.createdAt)}</Dado>
    </>,
  );
}
