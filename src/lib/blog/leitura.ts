import { CLINIC_TZ } from "@/lib/booking/timezone";

const PALAVRAS_POR_MINUTO = 200;

/**
 * Minutos de leitura: o campo `reading_minutes` quando preenchido; sem ele, as palavras
 * do texto (sem as tags) divididas por 200, para cima, no mínimo 1.
 */
export function minutosDeLeitura(reading: number | null, html: string): number {
  if (reading !== null) return reading;
  const palavras = html
    .replace(/<[^>]*>/g, " ")
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.ceil(palavras / PALAVRAS_POR_MINUTO));
}

const dataLonga = new Intl.DateTimeFormat("pt-BR", {
  timeZone: CLINIC_TZ,
  day: "numeric",
  month: "long",
  year: "numeric",
});

/** "15 de dezembro de 2026": a data do instante no calendário de Campo Grande. */
export function dataPorExtenso(instante: string): string {
  return dataLonga.format(new Date(instante));
}
