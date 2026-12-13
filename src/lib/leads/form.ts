import { HONEYPOT_FIELD, isBot } from "@/lib/security/honeypot";
import type { LeadFormValues, LeadInput } from "./create-lead";

/** Origens que o formulário pode declarar; qualquer outra vira `site`. */
export const LEAD_SOURCES = ["vitrine", "vitrine_modelo", "lp_aparelhos"] as const;
export type LeadSource = (typeof LEAD_SOURCES)[number];

/** Os `utm_*` que o lead guarda; os outros parâmetros do endereço ficam de fora. */
export const UTM_KEYS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content",
] as const;

/** Nomes dos campos do formulário de lead. */
export const LEAD_FIELDS = {
  name: "name",
  whatsapp: "whatsapp",
  modelId: "model_id",
  consent: "consent",
  source: "source",
  pagePath: "page_path",
  honeypot: HONEYPOT_FIELD,
} as const;

const text = (formData: FormData, key: string) => {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
};

/** Lê o formulário enviado e monta a entrada de `createLead`, sem confiar nos campos ocultos. */
export function readLeadForm(formData: FormData, ip: string): LeadInput {
  const values: LeadFormValues = {
    name: text(formData, LEAD_FIELDS.name),
    whatsapp: text(formData, LEAD_FIELDS.whatsapp),
    modelId: text(formData, LEAD_FIELDS.modelId),
    consent: formData.get(LEAD_FIELDS.consent) !== null,
  };
  const source = text(formData, LEAD_FIELDS.source);
  const pagePath = text(formData, LEAD_FIELDS.pagePath).trim();
  const utm: Record<string, string> = {};
  for (const key of UTM_KEYS) {
    const value = text(formData, key).trim().slice(0, 200);
    if (value) utm[key] = value;
  }
  return {
    values,
    isBot: isBot(formData),
    source: (LEAD_SOURCES as readonly string[]).includes(source) ? source : "site",
    pagePath: /^\/(?!\/)/.test(pagePath) ? pagePath.slice(0, 300) : null,
    utm,
    ip,
  };
}
