import { addDays, localDate, localToUtc, localWeekday } from "./timezone";

/** Os campos de `settings` que o motor usa. */
export type SlotSettings = {
  slotStepMinutes: number;
  minNoticeHours: number;
  horizonDays: number;
};

/** Duração e folga do tipo de atendimento, em minutos. */
export type SlotType = { durationMinutes: number; bufferMinutes: number };

/** Uma faixa de `availability_rules`: dia da semana (0 = domingo) e horas de Campo Grande. */
export type AvailabilityRule = {
  weekday: number;
  startTime: string;
  endTime: string;
  validFrom: string | null;
  validTo: string | null;
};

/** Um intervalo ocupado `[início, fim)`. */
export type BusyRange = { startsAt: string | Date; endsAt: string | Date };

/** Um agendamento: os cancelados não ocupam horário. */
export type BookedRange = BusyRange & { status: string };

/** Um dia com horário livre: a data de Campo Grande e os inícios em UTC (ISO). */
export type FreeDay = { date: string; times: string[] };

export type FreeTimesInput = {
  now: Date;
  settings: SlotSettings;
  type: SlotType;
  rules: AvailabilityRule[];
  blocks: BusyRange[];
  appointments: BookedRange[];
  externalBusy: BusyRange[];
};

const MINUTE = 60_000;

/**
 * Horários livres de um tipo de atendimento (BK-01), do dia de hoje em Campo Grande até
 * hoje mais `horizonDays - 1`. Cada faixa da regra oferece um horário no seu início e a
 * cada `slotStepMinutes`, enquanto duração mais folga cabem na faixa. Sai o horário a
 * menos de `minNoticeHours` de agora e o que sobrepõe bloqueio, agendamento não
 * cancelado ou ocupado externo; intervalos só encostados não contam. Dias sem horário
 * ficam de fora.
 */
export function computeFreeTimes(input: FreeTimesInput): FreeDay[] {
  const { now, settings, type, rules } = input;
  const length = (type.durationMinutes + type.bufferMinutes) * MINUTE;
  const step = settings.slotStepMinutes * MINUTE;
  const earliest = now.getTime() + settings.minNoticeHours * 60 * MINUTE;
  const busy = [
    ...input.blocks,
    ...input.externalBusy,
    ...input.appointments.filter((a) => a.status !== "cancelado"),
  ].map((r) => [new Date(r.startsAt).getTime(), new Date(r.endsAt).getTime()] as const);

  const today = localDate(now);
  const days: FreeDay[] = [];

  for (let i = 0; i < settings.horizonDays; i++) {
    const date = addDays(today, i);
    const weekday = localWeekday(date);
    const starts = new Set<number>();

    for (const rule of rules) {
      if (rule.weekday !== weekday) continue;
      if (rule.validFrom && rule.validFrom > date) continue;
      if (rule.validTo && rule.validTo < date) continue;
      const intervalEnd = localToUtc(date, rule.endTime).getTime();
      for (
        let start = localToUtc(date, rule.startTime).getTime();
        start + length <= intervalEnd;
        start += step
      ) {
        if (start < earliest) continue;
        const end = start + length;
        if (busy.some(([b0, b1]) => b0 < end && b1 > start)) continue;
        starts.add(start);
      }
    }

    if (starts.size > 0) {
      days.push({
        date,
        times: [...starts].sort((a, b) => a - b).map((t) => new Date(t).toISOString()),
      });
    }
  }
  return days;
}
