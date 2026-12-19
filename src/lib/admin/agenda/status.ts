import type { StatusAgendamento } from "./periodo";

/** Rótulos dos status na lista, no painel e em "Alterar status". */
export const ROTULOS_STATUS: Record<StatusAgendamento, string> = {
  pendente: "Pendente",
  confirmado: "Confirmado",
  realizado: "Realizado",
  faltou: "Faltou",
  cancelado: "Cancelado",
};

// A mesma lista do trigger da migration 0028 (AL-02 AC 1); cancelado é final.
const PROXIMOS: Record<StatusAgendamento, StatusAgendamento[]> = {
  pendente: ["confirmado", "cancelado"],
  confirmado: ["realizado", "faltou", "cancelado"],
  realizado: ["faltou"],
  faltou: ["realizado"],
  cancelado: [],
};

/** As mudanças oferecidas a partir do status; realizado e faltou só depois do início. */
export function mudancasValidas(
  status: StatusAgendamento,
  inicio: Date,
  agora: Date,
): StatusAgendamento[] {
  const comecou = inicio.getTime() <= agora.getTime();
  return PROXIMOS[status].filter(
    (proximo) => comecou || (proximo !== "realizado" && proximo !== "faltou"),
  );
}
