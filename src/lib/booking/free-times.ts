import {
  type AvailabilityRule,
  type BookedRange,
  type BusyRange,
  type FreeDay,
  type SlotSettings,
  computeFreeTimes,
} from "./slots";

/** O que o site diz quando a agenda não pôde ser lida (BK-03, AC 14). */
export const AGENDA_UNAVAILABLE_MESSAGE =
  "Não conseguimos carregar os horários agora. Tente de novo ou fale com a clínica pelo WhatsApp.";

/** A leitura da agenda falhou: a tela mostra o erro com "Tentar de novo", nunca "sem horário". */
export class AgendaUnavailable extends Error {
  constructor(cause?: unknown) {
    super("agenda indisponível", { cause });
    this.name = "AgendaUnavailable";
  }
}

/** O tipo de atendimento como a agenda pública precisa dele. */
export type BookableType = {
  id: string;
  slug: string;
  name: string;
  durationMinutes: number;
  bufferMinutes: number;
  allowsPresential: boolean;
  allowsTeleconsult: boolean;
  isActive: boolean;
  bookableOnline: boolean;
};

export type AgendaConfig = {
  type: BookableType | null;
  settings: SlotSettings;
  rules: AvailabilityRule[];
};

export type AgendaBusy = {
  blocks: BusyRange[];
  appointments: BookedRange[];
  externalBusy: BusyRange[];
};

export type AgendaReader = {
  /** Tipo pelo slug (ou null), settings e regras de disponibilidade. */
  config(typeSlug: string): Promise<AgendaConfig>;
  /** Bloqueios, agendamentos e ocupado externo que cruzam `[from, to)`. */
  busy(from: Date, to: Date): Promise<AgendaBusy>;
};

export type FreeTimesDeps = { reader: AgendaReader; now?: () => Date };

export type FreeTimes = { type: BookableType | null; days: FreeDay[] };

const DAY = 24 * 60 * 60_000;

/**
 * Horários livres de um tipo para o site (BK-01, BK-02). Tipo desconhecido, inativo ou
 * fora do agendamento online não tem horário. O que sai tem só a data de Campo Grande e
 * os instantes de início: nada de nome, contato, status ou id de agendamento.
 */
export async function getFreeTimes(typeSlug: string, deps: FreeTimesDeps): Promise<FreeTimes> {
  const now = (deps.now ?? (() => new Date()))();
  let config: AgendaConfig;
  try {
    config = await deps.reader.config(typeSlug);
  } catch (error) {
    throw new AgendaUnavailable(error);
  }
  const { type, settings, rules } = config;
  if (!type || !type.isActive || !type.bookableOnline) return { type: null, days: [] };

  // Um dia a mais cobre o fim do último dia do horizonte em qualquer hora de hoje.
  const to = new Date(now.getTime() + (settings.horizonDays + 1) * DAY);
  let busy: AgendaBusy;
  try {
    busy = await deps.reader.busy(now, to);
  } catch (error) {
    throw new AgendaUnavailable(error);
  }

  const days = computeFreeTimes({
    now,
    settings,
    type: { durationMinutes: type.durationMinutes, bufferMinutes: type.bufferMinutes },
    rules,
    blocks: busy.blocks.map(({ startsAt, endsAt }) => ({ startsAt, endsAt })),
    appointments: busy.appointments.map(({ startsAt, endsAt, status }) => ({
      startsAt,
      endsAt,
      status,
    })),
    externalBusy: busy.externalBusy.map(({ startsAt, endsAt }) => ({ startsAt, endsAt })),
  });
  return { type, days: days.map(({ date, times }) => ({ date, times })) };
}
