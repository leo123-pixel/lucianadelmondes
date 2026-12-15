import { PRIVACIDADE_ATUALIZADA_EM } from "@/content/privacidade";
import type { FreeTimes } from "./free-times";
import type { FreeDay } from "./slots";
import { createBookingToken } from "./tokens";
import { type BookingFieldErrors, type PatientInput, validatePatient } from "./validate";

export const BOOKING_COPY = {
  taken: "Este horário acabou de ser reservado. Escolha outro, por favor.",
  rateLimited: "Muitas tentativas. Tente de novo mais tarde ou fale com a clínica pelo WhatsApp.",
  error: "Não conseguimos concluir agora. Tente de novo ou fale com a clínica pelo WhatsApp.",
} as const;

export const MODALITIES = ["presencial", "teleconsulta"] as const;
export type Modality = (typeof MODALITIES)[number];

/** De onde o agendamento veio (`appointments.source`). */
export const BOOKING_SOURCES = ["agendar", "landing-avaliacao"] as const;
export type BookingSource = (typeof BOOKING_SOURCES)[number];

/**
 * O que a confirmação (passo 5) mostra: nada que o paciente não tenha escolhido ou digitado,
 * e se o e-mail de confirmação saiu (Q41).
 */
export type BookingSummary = {
  modality: Modality;
  startsAt: string;
  email: string;
  emailSent: boolean;
};

/** Estado da tela depois de um envio; fora o sucesso, o navegador mantém o que foi digitado. */
export type BookingState =
  | { status: "idle" }
  | { status: "booked"; summary: BookingSummary }
  | { status: "invalid"; errors: BookingFieldErrors }
  | { status: "taken"; message: string; days: FreeDay[] }
  | { status: "rate_limited"; message: string }
  | { status: "error"; message: string };

export type BookingInput = {
  typeSlug: string;
  modality: string;
  startsAt: string;
  patient: PatientInput;
  /** Slug do modelo de interesse (`?modelo=`), ou vazio. */
  modelSlug: string;
  source: BookingSource;
  utm: Record<string, string>;
  /** O campo-armadilha veio preenchido. */
  isBot: boolean;
  ip: string;
};

/** Os argumentos de `book_appointment`. */
export type BookingRow = {
  typeId: string;
  modality: Modality;
  startsAt: string;
  name: string;
  whatsapp: string;
  email: string;
  consentAt: string;
  consentVersion: string;
  interestModelId: string | null;
  source: BookingSource;
  utm: Record<string, string>;
  rescheduleHash: string;
  cancelHash: string;
};

export type BookingRepository = {
  /** Id e nome do modelo ativo com esse slug, ou null. */
  activeModel(slug: string): Promise<{ id: string; name: string } | null>;
  book(
    row: BookingRow,
  ): Promise<{ status: "ok"; appointmentId: string; endsAt: string } | { status: "taken" }>;
};

/** O que o E6 recebe para mandar a confirmação com os links e o aviso à clínica. */
export type BookedEvent = {
  appointmentId: string;
  typeName: string;
  modality: Modality;
  startsAt: string;
  endsAt: string;
  name: string;
  email: string;
  whatsapp: string;
  source: BookingSource;
  utm: Record<string, string>;
  interestModelName: string | null;
  rescheduleToken: string;
  cancelToken: string;
};

export type BookingDeps = {
  repo: BookingRepository;
  freeTimes: (typeSlug: string) => Promise<FreeTimes>;
  rateLimit: (
    key: string,
    options: { windowSeconds: number; max: number },
  ) => Promise<{ allowed: boolean }>;
  secret: string;
  now?: () => Date;
  /**
   * Manda a confirmação e o aviso à clínica (E6) e diz se o e-mail ao paciente saiu. Uma
   * falha aqui não desfaz o agendamento; sem o hook, nenhum e-mail sai.
   */
  onBooked?: (event: BookedEvent) => Promise<{ emailSent: boolean }>;
};

const RATE_LIMIT = { windowSeconds: 60 * 60, max: 5 };

const isModality = (value: string): value is Modality =>
  (MODALITIES as readonly string[]).includes(value);

function sameInstant(a: string, b: string): boolean {
  const ta = new Date(a).getTime();
  return !Number.isNaN(ta) && ta === new Date(b).getTime();
}

/**
 * Grava o agendamento do site (BK-04), nesta ordem: honeypot (mesma confirmação, nada
 * gravado), validação, limite `agendamento:<ip>` (5 por hora), tipo e modalidade, horário
 * entre os livres do motor, modelo de interesse, tokens e a função do banco. Horário
 * tomado, aqui ou na trava do banco, devolve os horários livres de agora.
 */
export async function bookAppointment(
  input: BookingInput,
  deps: BookingDeps,
): Promise<BookingState> {
  const now = (deps.now ?? (() => new Date()))();
  const modality = isModality(input.modality) ? input.modality : null;

  if (input.isBot) {
    return {
      status: "booked",
      summary: {
        modality: modality ?? "presencial",
        startsAt: input.startsAt,
        email: input.patient.email.trim(),
        emailSent: true,
      },
    };
  }

  const validation = validatePatient(input.patient);
  if (!validation.ok) return { status: "invalid", errors: validation.errors };

  const limit = await deps.rateLimit(`agendamento:${input.ip}`, RATE_LIMIT);
  if (!limit.allowed) return { status: "rate_limited", message: BOOKING_COPY.rateLimited };

  try {
    const { type, days } = await deps.freeTimes(input.typeSlug);
    if (!type || !modality) return { status: "error", message: BOOKING_COPY.error };
    const allowed = modality === "presencial" ? type.allowsPresential : type.allowsTeleconsult;
    if (!allowed) return { status: "error", message: BOOKING_COPY.error };

    const free = days.some((day) => day.times.some((t) => sameInstant(t, input.startsAt)));
    if (!free) return { status: "taken", message: BOOKING_COPY.taken, days };
    const startsAt = new Date(input.startsAt).toISOString();

    const modelSlug = input.modelSlug.trim();
    let interestModel: { id: string; name: string } | null = null;
    if (modelSlug) {
      try {
        interestModel = await deps.repo.activeModel(modelSlug);
      } catch (error) {
        // O modelo de interesse é um detalhe: sem ele, o agendamento segue.
        console.warn("agendamento: modelo de interesse não lido", error);
      }
    }

    const reschedule = createBookingToken(deps.secret);
    const cancel = createBookingToken(deps.secret);
    const { name, whatsapp, email } = validation.data;
    const result = await deps.repo.book({
      typeId: type.id,
      modality,
      startsAt,
      name,
      whatsapp,
      email,
      consentAt: now.toISOString(),
      consentVersion: PRIVACIDADE_ATUALIZADA_EM.iso,
      interestModelId: interestModel?.id ?? null,
      source: input.source,
      utm: input.utm,
      rescheduleHash: reschedule.hash,
      cancelHash: cancel.hash,
    });

    if (result.status === "taken") {
      const fresh = await deps.freeTimes(input.typeSlug).catch(() => ({
        days: days
          .map((d) => ({ date: d.date, times: d.times.filter((t) => !sameInstant(t, startsAt)) }))
          .filter((d) => d.times.length > 0),
      }));
      return { status: "taken", message: BOOKING_COPY.taken, days: fresh.days };
    }

    let emailSent = false;
    if (deps.onBooked) {
      emailSent = await deps
        .onBooked({
          appointmentId: result.appointmentId,
          typeName: type.name,
          modality,
          startsAt,
          endsAt: result.endsAt,
          name,
          email,
          whatsapp,
          source: input.source,
          utm: input.utm,
          interestModelName: interestModel?.name ?? null,
          rescheduleToken: reschedule.token,
          cancelToken: cancel.token,
        })
        .then((r) => r.emailSent)
        .catch((error) => {
          console.error("agendamento: aviso após gravar falhou", error);
          return false;
        });
    }
    return { status: "booked", summary: { modality, startsAt, email, emailSent } };
  } catch (error) {
    console.error("agendamento: não foi possível gravar", error);
    return { status: "error", message: BOOKING_COPY.error };
  }
}
