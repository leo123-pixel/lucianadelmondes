import { z } from "zod";
import { LEAD_MESSAGES, validateLead } from "@/lib/leads/validate";

/** Mensagens do passo 4, uma por campo, mostradas ao lado dele (BK-04, AC 2). */
export const BOOKING_MESSAGES = {
  name: LEAD_MESSAGES.name,
  whatsapp: LEAD_MESSAGES.whatsapp,
  email: "Informe um e-mail válido, para receber a confirmação.",
  consent: "Para agendar, aceite a política de privacidade.",
} as const;

export type BookingField = keyof typeof BOOKING_MESSAGES;
export type BookingFieldErrors = Partial<Record<BookingField, string>>;

export type PatientInput = { name: string; whatsapp: string; email: string; consent: boolean };
export type ValidPatient = { name: string; whatsapp: string; email: string };

export type PatientValidation =
  { ok: true; data: ValidPatient } | { ok: false; errors: BookingFieldErrors };

const emailSchema = z
  .string()
  .transform((v) => v.trim())
  .pipe(z.email().max(254));

/**
 * Valida os dados do paciente de uma vez: nome e WhatsApp com as regras do lead (E3),
 * e-mail obrigatório até 254 caracteres e aceite da política.
 */
export function validatePatient(input: PatientInput): PatientValidation {
  const errors: BookingFieldErrors = {};
  const lead = validateLead({ name: input.name, whatsapp: input.whatsapp, consent: true });
  if (!lead.ok) {
    if (lead.errors.name) errors.name = BOOKING_MESSAGES.name;
    if (lead.errors.whatsapp) errors.whatsapp = BOOKING_MESSAGES.whatsapp;
  }
  const email = emailSchema.safeParse(input.email);
  if (!email.success) errors.email = BOOKING_MESSAGES.email;
  if (input.consent !== true) errors.consent = BOOKING_MESSAGES.consent;

  if (!lead.ok || !email.success || Object.keys(errors).length > 0) return { ok: false, errors };
  return {
    ok: true,
    data: { name: lead.data.name, whatsapp: lead.data.whatsapp, email: email.data },
  };
}
