import { z } from "zod";

/** DDDs do plano de numeração da Anatel. */
export const DDDS = new Set([
  11, 12, 13, 14, 15, 16, 17, 18, 19, 21, 22, 24, 27, 28, 31, 32, 33, 34, 35, 37, 38, 41, 42, 43,
  44, 45, 46, 47, 48, 49, 51, 53, 54, 55, 61, 62, 63, 64, 65, 66, 67, 68, 69, 71, 73, 74, 75, 77,
  79, 81, 82, 83, 84, 85, 86, 87, 88, 89, 91, 92, 93, 94, 95, 96, 97, 98, 99,
]);

export const LEAD_MESSAGES = {
  name: "Informe seu nome, com 2 a 80 caracteres.",
  whatsapp: "Informe o WhatsApp com DDD, com 10 ou 11 números.",
  consent: "Para enviar, aceite a política de privacidade.",
} as const;

export type LeadField = keyof typeof LEAD_MESSAGES;
export type LeadFieldErrors = Partial<Record<LeadField, string>>;

/** Só os dígitos; um +55 na frente (12 ou 13 dígitos) sai. */
export function whatsappDigits(value: string): string {
  const digits = value.replace(/\D/g, "");
  if ((digits.length === 12 || digits.length === 13) && digits.startsWith("55")) {
    return digits.slice(2);
  }
  return digits;
}

const nameSchema = z
  .string()
  .transform((v) => v.trim().replace(/\s+/g, " "))
  .refine((v) => {
    const length = [...v].length;
    return length >= 2 && length <= 80;
  });

const whatsappSchema = z
  .string()
  .transform(whatsappDigits)
  .refine((v) => /^\d{10,11}$/.test(v) && DDDS.has(Number(v.slice(0, 2))));

const leadSchema = z.object({
  name: nameSchema,
  whatsapp: whatsappSchema,
  consent: z.literal(true),
});

export type LeadInput = { name: string; whatsapp: string; consent: boolean };
export type ValidLead = { name: string; whatsapp: string };

export type LeadValidation = { ok: true; data: ValidLead } | { ok: false; errors: LeadFieldErrors };

/** Valida nome, WhatsApp e aceite de uma vez e devolve o erro de cada campo (AP-04, AC 4 e 5). */
export function validateLead(input: LeadInput): LeadValidation {
  const result = leadSchema.safeParse(input);
  if (result.success) {
    return { ok: true, data: { name: result.data.name, whatsapp: result.data.whatsapp } };
  }
  const errors: LeadFieldErrors = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0];
    if (field === "name" || field === "whatsapp" || field === "consent") {
      errors[field] = LEAD_MESSAGES[field];
    }
  }
  return { ok: false, errors };
}
