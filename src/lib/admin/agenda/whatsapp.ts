import { whatsappDigits } from "@/lib/leads/validate";

/**
 * O WhatsApp do paciente no painel (AL-01 AC 8 e 9). Gravado com 10 ou 11 dígitos (DDD e
 * número), às vezes com o 55 e sinais; a página só mostra o DDD e o primeiro dígito.
 */
export function mascararWhatsapp(numero: string): string {
  const digitos = whatsappDigits(numero);
  const resto = digitos.length - 3;
  const antes = Math.max(resto - 4, 0);
  return `(${digitos.slice(0, 2)}) ${digitos.charAt(2)} ${"·".repeat(antes)}-${"·".repeat(4)}`;
}

export function linkWhatsapp(numero: string): string {
  return `https://wa.me/55${whatsappDigits(numero)}`;
}
