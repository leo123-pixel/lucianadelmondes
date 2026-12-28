import { addDays, localDate, localToUtc, localWeekday } from "@/lib/booking/timezone";
import type { LeadSource } from "@/lib/leads/form";
import type { Database } from "@/lib/supabase/types";

export type StatusLead = Database["public"]["Enums"]["lead_status"];

export const ROTULO_LEAD: Record<StatusLead, string> = {
  novo: "Novo",
  em_contato: "Em contato",
  avaliacao_agendada: "Avaliação agendada",
  adaptado: "Adaptado",
  perdido: "Perdido",
};

const CAMPANHA: Record<string, string> = {
  instagram: "Instagram",
  google: "Google",
  facebook: "Facebook",
};

const PAGINA: Record<LeadSource | "site", string> = {
  vitrine: "Vitrine",
  vitrine_modelo: "Página do modelo",
  lp_aparelhos: "Landing aparelhos",
  site: "Site",
};

/**
 * De onde o lead veio: a campanha (`utm_source`) quando houver, senão a página. Um valor
 * novo aparece como está gravado.
 */
export function origemDoLead(source: string, utm: unknown): string {
  const campanha =
    utm && typeof utm === "object" && "utm_source" in utm && typeof utm.utm_source === "string"
      ? utm.utm_source.trim()
      : "";
  const chave = campanha.toLowerCase();
  if (campanha) return Object.hasOwn(CAMPANHA, chave) ? CAMPANHA[chave] : campanha;
  return Object.hasOwn(PAGINA, source) ? PAGINA[source as LeadSource] : source;
}

/** Segunda-feira, 00:00 em Campo Grande, da semana do instante (VL-04, AC 4). */
export function inicioDaSemana(agora: Date): Date {
  const hoje = localDate(agora);
  const desdeSegunda = (localWeekday(hoje) + 6) % 7;
  return localToUtc(addDays(hoje, -desdeSegunda), "00:00");
}
