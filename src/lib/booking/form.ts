import { UTM_KEYS } from "@/lib/leads/form";
import { HONEYPOT_FIELD, isBot } from "@/lib/security/honeypot";
import { BOOKING_SOURCES, type BookingInput, type BookingSource } from "./book";

/** Nomes dos campos dos formulários de agendamento, reagendamento e cancelamento. */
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

export const text = (formData: FormData, key: string) => {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
};

/** Lê o formulário de agendamento sem confiar nos campos ocultos: origem fora da lista vira `agendar`. */
export function readBookingForm(formData: FormData, ip: string): BookingInput {
  const source = text(formData, BOOKING_FIELDS.source);
  const utm: Record<string, string> = {};
  for (const key of UTM_KEYS) {
    const value = text(formData, key).trim().slice(0, 200);
    if (value) utm[key] = value;
  }
  return {
    typeSlug: text(formData, BOOKING_FIELDS.type).trim(),
    modality: text(formData, BOOKING_FIELDS.modality).trim(),
    startsAt: text(formData, BOOKING_FIELDS.startsAt).trim(),
    patient: {
      name: text(formData, BOOKING_FIELDS.name),
      whatsapp: text(formData, BOOKING_FIELDS.whatsapp),
      email: text(formData, BOOKING_FIELDS.email),
      consent: formData.get(BOOKING_FIELDS.consent) !== null,
    },
    modelSlug: text(formData, BOOKING_FIELDS.model).trim().slice(0, 100),
    source: (BOOKING_SOURCES as readonly string[]).includes(source)
      ? (source as BookingSource)
      : "agendar",
    utm,
    isBot: isBot(formData),
    ip,
  };
}
