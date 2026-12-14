import { HONEYPOT_FIELD } from "@/lib/security/honeypot";

/**
 * Nomes dos campos dos formulários de agendamento, reagendamento e cancelamento. Fica
 * fora de `form.ts` para o navegador não carregar o domínio (e o `node:crypto` dos tokens).
 */
export const BOOKING_FIELDS = {
  type: "tipo",
  modality: "modalidade",
  startsAt: "inicio",
  name: "name",
  whatsapp: "whatsapp",
  email: "email",
  consent: "consent",
  model: "modelo",
  source: "source",
  token: "token",
  honeypot: HONEYPOT_FIELD,
} as const;

/** Tipo que o cartão da landing de avaliação agenda, sempre presencial (BK-05). */
export const TIPO_LANDING = "avaliacao-auditiva";
