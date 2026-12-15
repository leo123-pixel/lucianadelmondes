import { BOOKING_COPY, type Modality } from "./book";
import type { FreeTimes } from "./free-times";
import type { FreeDay } from "./slots";
import { createBookingToken, verifyBookingToken } from "./tokens";

export const LINK_COPY = {
  invalid: "Este link não é válido. Fale com a clínica pelo WhatsApp.",
  expired: "Este link não vale mais. Fale com a clínica pelo WhatsApp.",
} as const;

/** "Faltam menos de 24 horas para o seu horário. …", com o prazo de `settings`. */
export const deadlineMessage = (hours: number) =>
  `Faltam menos de ${hours} horas para o seu horário. Para mudar ou cancelar, fale com a clínica pelo WhatsApp.`;

/** O agendamento como a página do link o mostra: sem nome, WhatsApp ou e-mail (BK-06, AC 9). */
export type LinkAppointment = {
  typeSlug: string;
  typeName: string;
  modality: Modality;
  startsAt: string;
};

export type LinkView =
  | { kind: "invalid" }
  | { kind: "expired" }
  | { kind: "deadline"; hours: number }
  | { kind: "reschedule" | "cancel"; appointment: LinkAppointment };

/** Contato do paciente: só para o e-mail e o aviso à clínica, nunca para `LinkView`. */
export type LinkContact = { name: string; email: string; whatsapp: string };

export type TokenRow = {
  purpose: "reschedule" | "cancel";
  expiresAt: string;
  usedAt: string | null;
  appointment: { id: string; status: string; endsAt: string } & LinkAppointment;
  contact: LinkContact;
};

/** Resposta de `reschedule_appointment` e `cancel_appointment`. */
export type LinkDbStatus = "ok" | "taken" | "invalid" | "expired" | "deadline";

export type LinkRepository = {
  tokenByHash(hash: string): Promise<TokenRow | null>;
  deadlineHours(): Promise<number>;
  /** Com `ok`, o número de reagendamentos (`SEQUENCE` do `.ics`) e o novo fim. */
  reschedule(
    hash: string,
    startsAt: string,
    rescheduleHash: string,
    cancelHash: string,
  ): Promise<{ status: LinkDbStatus; sequence?: number; endsAt?: string }>;
  cancel(hash: string): Promise<LinkDbStatus>;
};

/** O que o E6 recebe para mandar o horário novo com os links novos e o aviso à clínica. */
export type RescheduledEvent = LinkAppointment & {
  appointmentId: string;
  previousStartsAt: string;
  endsAt: string;
  sequence: number;
  contact: LinkContact;
  rescheduleToken: string;
  cancelToken: string;
};

/** O que o E6 recebe para mandar a confirmação do cancelamento e o aviso à clínica. */
export type CancelledEvent = LinkAppointment & { appointmentId: string; contact: LinkContact };

type Notice = { emailSent: boolean };

export type LinkDeps = {
  repo: LinkRepository;
  secret: string;
  now?: () => Date;
  freeTimes?: (typeSlug: string) => Promise<FreeTimes>;
  /**
   * Mandam o e-mail ao paciente e o aviso à clínica (E6) e dizem se o e-mail saiu. Uma falha
   * aqui não desfaz a mudança; sem o hook, nenhum e-mail sai.
   */
  onRescheduled?: (event: RescheduledEvent) => Promise<Notice>;
  onCancelled?: (event: CancelledEvent) => Promise<Notice>;
};

export type LinkActionState =
  | { status: "idle" }
  | { status: "rescheduled"; startsAt: string; emailSent: boolean }
  | { status: "cancelled"; emailSent: boolean }
  | { status: "taken"; message: string; days: FreeDay[] }
  | { status: "invalid" | "expired" | "deadline" | "error"; message: string };

const HOUR = 60 * 60_000;

/**
 * O que o link mostra (BK-06): assinatura errada ou hash sem linha é inválido (404);
 * token usado, vencido ou de agendamento cancelado não vale mais; a menos do prazo de
 * `settings` do horário, nenhuma ação; senão, reagendar ou cancelar conforme o token.
 */
export async function readBookingLink(token: string, deps: LinkDeps): Promise<LinkView> {
  return (await readLink(token, deps)).view;
}

/** A leitura do link com a linha lida, para a ação saber o agendamento e o contato. */
async function readLink(
  token: string,
  deps: LinkDeps,
): Promise<{ view: LinkView; row: TokenRow | null }> {
  const hash = verifyBookingToken(token, deps.secret);
  if (!hash) return { view: { kind: "invalid" }, row: null };
  const row = await deps.repo.tokenByHash(hash);
  if (!row) return { view: { kind: "invalid" }, row: null };
  return { view: await viewOf(row, deps), row };
}

async function viewOf(row: TokenRow, deps: LinkDeps): Promise<LinkView> {
  const now = (deps.now ?? (() => new Date()))().getTime();
  if (
    row.usedAt ||
    new Date(row.expiresAt).getTime() <= now ||
    row.appointment.status === "cancelado"
  ) {
    return { kind: "expired" };
  }
  const hours = await deps.repo.deadlineHours();
  if (new Date(row.appointment.startsAt).getTime() - hours * HOUR <= now) {
    return { kind: "deadline", hours };
  }
  const { typeSlug, typeName, modality, startsAt } = row.appointment;
  return { kind: row.purpose, appointment: { typeSlug, typeName, modality, startsAt } };
}

/** Resposta de uma ação cujo link não leva a ela; um token da outra finalidade não existe para esta ação. */
function refusal(view: LinkView): LinkActionState {
  if (view.kind === "deadline") return { status: "deadline", message: deadlineMessage(view.hours) };
  if (view.kind === "expired") return { status: "expired", message: LINK_COPY.expired };
  return { status: "invalid", message: LINK_COPY.invalid };
}

async function fromDb(
  status: Exclude<LinkDbStatus, "ok" | "taken">,
  deps: LinkDeps,
): Promise<LinkActionState> {
  if (status === "deadline")
    return { status: "deadline", message: deadlineMessage(await deps.repo.deadlineHours()) };
  if (status === "expired") return { status: "expired", message: LINK_COPY.expired };
  return { status: "invalid", message: LINK_COPY.invalid };
}

/** O hook do E6, se houver; sem ele, ou se ele falha, o e-mail não saiu (Q41). */
async function notice<E>(
  hook: ((event: E) => Promise<Notice>) | undefined,
  event: E,
  label: string,
): Promise<boolean> {
  if (!hook) return false;
  try {
    return (await hook(event)).emailSent;
  } catch (error) {
    console.error(`${label}: aviso após gravar falhou`, error);
    return false;
  }
}

const sameInstant = (a: string, b: string) => {
  const t = new Date(a).getTime();
  return !Number.isNaN(t) && t === new Date(b).getTime();
};

/** Muda o horário pelo link de reagendar; o novo horário tem de estar entre os livres. */
export async function rescheduleByLink(
  token: string,
  startsAt: string,
  deps: LinkDeps,
): Promise<LinkActionState> {
  try {
    const { view, row } = await readLink(token, deps);
    if (view.kind !== "reschedule" || !row) return refusal(view);
    if (!deps.freeTimes) throw new Error("freeTimes ausente");

    const { days } = await deps.freeTimes(view.appointment.typeSlug);
    if (!days.some((d) => d.times.some((t) => sameInstant(t, startsAt)))) {
      return { status: "taken", message: BOOKING_COPY.taken, days };
    }
    const start = new Date(startsAt).toISOString();
    const hash = verifyBookingToken(token, deps.secret) as string;
    const reschedule = createBookingToken(deps.secret);
    const cancel = createBookingToken(deps.secret);
    const result = await deps.repo.reschedule(hash, start, reschedule.hash, cancel.hash);
    const status = result.status;

    if (status === "taken") {
      const fresh = await deps.freeTimes(view.appointment.typeSlug);
      return { status: "taken", message: BOOKING_COPY.taken, days: fresh.days };
    }
    if (status !== "ok") return fromDb(status, deps);

    // Sem o fim lido do banco, o novo fim mantém a duração do agendamento.
    const duration =
      new Date(row.appointment.endsAt).getTime() - new Date(row.appointment.startsAt).getTime();
    const emailSent = await notice(
      deps.onRescheduled,
      {
        ...view.appointment,
        appointmentId: row.appointment.id,
        previousStartsAt: view.appointment.startsAt,
        startsAt: start,
        endsAt: result.endsAt ?? new Date(new Date(start).getTime() + duration).toISOString(),
        sequence: result.sequence ?? 1,
        contact: row.contact,
        rescheduleToken: reschedule.token,
        cancelToken: cancel.token,
      },
      "reagendamento",
    );
    return { status: "rescheduled", startsAt: start, emailSent };
  } catch (error) {
    console.error("reagendamento: não foi possível concluir", error);
    return { status: "error", message: BOOKING_COPY.error };
  }
}

/** Cancela pelo link de cancelar. */
export async function cancelByLink(token: string, deps: LinkDeps): Promise<LinkActionState> {
  try {
    const { view, row } = await readLink(token, deps);
    if (view.kind !== "cancel" || !row) return refusal(view);
    const hash = verifyBookingToken(token, deps.secret) as string;
    const status = await deps.repo.cancel(hash);
    if (status === "taken") throw new Error("cancelamento não devolve taken");
    if (status !== "ok") return fromDb(status, deps);
    const emailSent = await notice(
      deps.onCancelled,
      { ...view.appointment, appointmentId: row.appointment.id, contact: row.contact },
      "cancelamento",
    );
    return { status: "cancelled", emailSent };
  } catch (error) {
    console.error("cancelamento: não foi possível concluir", error);
    return { status: "error", message: BOOKING_COPY.error };
  }
}
