import { whatsappDigits } from "@/lib/leads/validate";

/** "(67) 9 ····-····": só o DDD e o primeiro dígito (AL-01, AC 9). */
export function mascarar(whatsapp: string): string {
  const digitos = whatsappDigits(whatsapp);
  const resto = digitos.length === 11 ? "····-····" : "···-····";
  return `(${digitos.slice(0, 2)}) ${digitos.charAt(2)} ${resto}`;
}

/** A conversa com o paciente; o banco guarda o número sem o 55 (AL-01, AC 8). */
export function conversa(whatsapp: string): string {
  return `https://wa.me/55${whatsappDigits(whatsapp)}`;
}
