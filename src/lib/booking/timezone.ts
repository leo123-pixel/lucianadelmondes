/**
 * Datas e horas da agenda no fuso da clínica (AD-004). Nada aqui usa o fuso do processo:
 * o servidor da Vercel roda em UTC e o navegador do paciente pode estar em qualquer fuso.
 *
 * Uma data local é uma string "AAAA-MM-DD" do calendário de Campo Grande; um instante é
 * um `Date` (UTC).
 */
export const CLINIC_TZ = "America/Campo_Grande";

const partsFormat = new Intl.DateTimeFormat("en-CA", {
  timeZone: CLINIC_TZ,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hourCycle: "h23",
});

function clinicParts(instant: Date) {
  const parts = Object.fromEntries(
    partsFormat.formatToParts(instant).map((p) => [p.type, p.value]),
  ) as Record<string, string>;
  return {
    year: Number(parts.year),
    month: Number(parts.month),
    day: Number(parts.day),
    hour: Number(parts.hour),
    minute: Number(parts.minute),
    second: Number(parts.second),
  };
}

const pad = (n: number) => String(n).padStart(2, "0");

/** A data de Campo Grande no instante dado, mesmo quando em UTC já é o dia seguinte. */
export function localDate(instant: Date): string {
  const p = clinicParts(instant);
  return `${p.year}-${pad(p.month)}-${pad(p.day)}`;
}

function parseDate(date: string): [number, number, number] {
  const [y, m, d] = date.split("-").map(Number);
  return [y, m, d];
}

/** Dia da semana da data local: 0 é domingo, como `availability_rules.weekday`. */
export function localWeekday(date: string): number {
  const [y, m, d] = parseDate(date);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

/** A data local `n` dias depois (ou antes, com `n` negativo). */
export function addDays(date: string, n: number): string {
  const [y, m, d] = parseDate(date);
  const next = new Date(Date.UTC(y, m - 1, d + n));
  return `${next.getUTCFullYear()}-${pad(next.getUTCMonth() + 1)}-${pad(next.getUTCDate())}`;
}

/** Minutos que o relógio de Campo Grande está à frente de UTC no instante (negativo: atrás). */
function offsetMinutes(instant: Date): number {
  const p = clinicParts(instant);
  const asUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
  return Math.round((asUtc - Math.floor(instant.getTime() / 1000) * 1000) / 60000);
}

/** O instante UTC de uma data e hora ("HH:MM" ou "HH:MM:SS") no relógio de Campo Grande. */
export function localToUtc(date: string, time: string): Date {
  const [y, m, d] = parseDate(date);
  const [hh, mm, ss = 0] = time.split(":").map(Number);
  const wall = Date.UTC(y, m - 1, d, hh, mm, ss);
  // Primeiro palpite com o deslocamento do próprio relógio; o segundo corrige uma mudança
  // de deslocamento entre os dois (horário de verão, se um dia voltar).
  let instant = wall - offsetMinutes(new Date(wall)) * 60000;
  instant = wall - offsetMinutes(new Date(instant)) * 60000;
  return new Date(instant);
}

const timeFormat = new Intl.DateTimeFormat("pt-BR", {
  timeZone: CLINIC_TZ,
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

/** "10:00": a hora de Campo Grande do instante. */
export function formatTime(instant: Date | string): string {
  return timeFormat.format(new Date(instant));
}

const chipWeekday = new Intl.DateTimeFormat("pt-BR", { weekday: "short", timeZone: "UTC" });
const chipLong = new Intl.DateTimeFormat("pt-BR", {
  weekday: "long",
  day: "numeric",
  month: "long",
  timeZone: "UTC",
});

/** O botão de um dia: "TER" e "14", e o rótulo por extenso para leitor de tela. */
export function formatDayChip(date: string): { weekday: string; day: string; label: string } {
  const [y, m, d] = parseDate(date);
  const noon = new Date(Date.UTC(y, m - 1, d, 12));
  return {
    weekday: chipWeekday.format(noon).replace(".", "").toUpperCase(),
    day: String(d),
    label: chipLong.format(noon),
  };
}

const longDate = new Intl.DateTimeFormat("pt-BR", {
  timeZone: CLINIC_TZ,
  weekday: "long",
  day: "numeric",
  month: "long",
});

/** "terça-feira, 14 de janeiro, às 10:00", no relógio de Campo Grande. */
export function formatLongDateTime(instant: Date | string): string {
  const date = new Date(instant);
  return `${longDate.format(date)}, às ${formatTime(date)}`;
}
