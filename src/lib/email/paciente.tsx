import type { ReactNode } from "react";
import type { PublicSettings } from "@/content/site";
import type { Modality } from "@/lib/booking/book";
import { formatLongDateTime } from "@/lib/booking/timezone";
import { CORES, formatAddress, LinkTexto, Moldura, Paragrafo, Titulo } from "./moldura";
import { renderEmail } from "./render";

export type EmailPronto = { subject: string; html: string; text: string };

export const PACIENTE_COPY = {
  confirmado: "Agendamento confirmado",
  presencial: "Presencial",
  teleconsulta: "Teleconsulta",
  linkChamada: "Antes do horário, a clínica envia pelo WhatsApp o link da chamada.",
  verNoMapa: "Ver no mapa",
  reagendar: "Reagendar",
  cancelar: "Cancelar",
  prazo: (horas: number) =>
    `Você pode reagendar ou cancelar por estes links até ${horas} horas antes do horário.`,
} as const;

/** "Olá, <primeiro nome>.": só a primeira palavra do nome (edge case do spec). */
export function primeiroNome(name: string): string {
  return name.trim().split(/\s+/)[0] ?? "";
}

export function mapaHref(settings: PublicSettings): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(formatAddress(settings))}`;
}

function agendamentoHref(siteUrl: string, token: string): string {
  return `${siteUrl.replace(/\/+$/, "")}/agendamento/${token}`;
}

function Item({ termo, children }: { termo: string; children: ReactNode }) {
  return (
    <>
      <Paragrafo
        style={{
          margin: "0",
          color: CORES.grafiteMedio,
          letterSpacing: "0.12em",
          textTransform: "uppercase",
        }}
      >
        {termo}
      </Paragrafo>
      <Paragrafo style={{ fontSize: "22px" }}>{children}</Paragrafo>
    </>
  );
}

/** Endereço e "Ver no mapa" no presencial; a frase da chamada na teleconsulta (NT-03 AC 3 e 4). */
export function Local({ modality, settings }: { modality: Modality; settings: PublicSettings }) {
  if (modality === "teleconsulta") return <Paragrafo>{PACIENTE_COPY.linkChamada}</Paragrafo>;
  return (
    <>
      <Paragrafo style={{ margin: "0 0 4px" }}>{formatAddress(settings)}</Paragrafo>
      <Paragrafo>
        <LinkTexto href={mapaHref(settings)}>{PACIENTE_COPY.verNoMapa}</LinkTexto>
      </Paragrafo>
    </>
  );
}

type Links = {
  siteUrl: string;
  rescheduleToken: string;
  cancelToken: string;
  deadlineHours: number;
};

/** "Reagendar" e "Cancelar" com os tokens, e a frase do prazo (NT-03 AC 5). */
function LinksDoAgendamento({ siteUrl, rescheduleToken, cancelToken, deadlineHours }: Links) {
  return (
    <>
      <Paragrafo>
        <LinkTexto href={agendamentoHref(siteUrl, rescheduleToken)}>
          {PACIENTE_COPY.reagendar}
        </LinkTexto>
        {"   ·   "}
        <LinkTexto href={agendamentoHref(siteUrl, cancelToken)}>{PACIENTE_COPY.cancelar}</LinkTexto>
      </Paragrafo>
      <Paragrafo>{PACIENTE_COPY.prazo(deadlineHours)}</Paragrafo>
    </>
  );
}

function modalidade(modality: Modality): string {
  return modality === "presencial" ? PACIENTE_COPY.presencial : PACIENTE_COPY.teleconsulta;
}

export type ConfirmacaoData = Links & {
  name: string;
  typeName: string;
  modality: Modality;
  /** Início (ISO, UTC), escrito por extenso no relógio de Campo Grande. */
  startsAt: string;
};

/** Confirmação ao paciente (NT-03). */
export async function confirmacaoEmail(
  data: ConfirmacaoData,
  settings: PublicSettings,
): Promise<EmailPronto> {
  const quando = formatLongDateTime(data.startsAt);
  const { html, text } = await renderEmail(
    <Moldura settings={settings} preview={`${data.typeName}, ${quando}`}>
      <Titulo>{PACIENTE_COPY.confirmado}</Titulo>
      <Paragrafo>{`Olá, ${primeiroNome(data.name)}.`}</Paragrafo>
      <Item termo="Atendimento">{data.typeName}</Item>
      <Item termo="Modalidade">{modalidade(data.modality)}</Item>
      <Item termo="Data e horário">{quando}</Item>
      <Local modality={data.modality} settings={settings} />
      <LinksDoAgendamento {...data} />
    </Moldura>,
  );
  return { subject: `${PACIENTE_COPY.confirmado}: ${data.typeName}, ${quando}`, html, text };
}
