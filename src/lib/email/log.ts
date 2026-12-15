import type { SendResult } from "./mailer";

export type EmailKind =
  | "confirmacao"
  | "reagendamento"
  | "cancelamento"
  | "lembrete"
  | "aviso-agendamento"
  | "aviso-reagendamento"
  | "aviso-cancelamento"
  | "aviso-lead";

/**
 * Registro de cada envio no log do servidor (NT-01 AC 8): só o tipo, o id do registro e
 * o resultado. Nunca nome, e-mail ou WhatsApp.
 */
export function logEmail(kind: EmailKind, recordId: string, result: SendResult) {
  if (result.ok) {
    console.info(`[email] ${kind} ${recordId} ok`);
  } else {
    console.warn(`[email] ${kind} ${recordId} falhou: ${result.reason}`);
  }
}
