import type { Database } from "@/lib/supabase/types";

export type StatusAgendamento = Database["public"]["Enums"]["appointment_status"];

/** Na ordem do atendimento, a mesma do filtro. */
export const STATUS: readonly StatusAgendamento[] = [
  "pendente",
  "confirmado",
  "realizado",
  "faltou",
  "cancelado",
];

export const ROTULO_STATUS: Record<StatusAgendamento, string> = {
  pendente: "Pendente",
  confirmado: "Confirmado",
  realizado: "Realizado",
  faltou: "Faltou",
  cancelado: "Cancelado",
};

/** A mesma tabela do trigger `check_appointment_status_change` (AL-02, AC 1 e 9). */
const MUDANCAS: Record<StatusAgendamento, readonly StatusAgendamento[]> = {
  pendente: ["confirmado", "cancelado"],
  confirmado: ["realizado", "faltou", "cancelado"],
  realizado: ["faltou"],
  faltou: ["realizado"],
  cancelado: [],
};

export const ehStatus = (valor: unknown): valor is StatusAgendamento =>
  (STATUS as readonly unknown[]).includes(valor);

/** As mudanças oferecidas: "realizado" e "faltou" só depois do início (AL-02, AC 1 e 2). */
export function mudancasValidas(
  status: StatusAgendamento,
  inicio: string,
  agora: Date,
): StatusAgendamento[] {
  const comecou = new Date(inicio).getTime() <= agora.getTime();
  return MUDANCAS[status].filter((para) => comecou || (para !== "realizado" && para !== "faltou"));
}

export function podeMudar(
  de: StatusAgendamento,
  para: StatusAgendamento,
  inicio: string,
  agora: Date,
): boolean {
  return mudancasValidas(de, inicio, agora).includes(para);
}
