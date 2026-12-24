import type { Agendamento } from "./leitura";
import { ehStatus, podeMudar, type StatusAgendamento } from "./status";

export type PedidoDeStatus = {
  id: string;
  /** O status que a tela mostrava. */
  de: string;
  para: string;
  /** Só vale para "cancelado": veio da tela de confirmação. */
  confirmado: boolean;
};

export type ResultadoDeStatus =
  | "sem-mudanca"
  | "confirmar"
  | "atualizado"
  | "cancelado"
  | "cancelado-sem-email"
  | "mudou"
  | "nao-encontrado"
  | "erro";

export const AVISOS_STATUS: Partial<Record<ResultadoDeStatus, { texto: string; erro?: boolean }>> =
  {
    atualizado: { texto: "Status atualizado." },
    cancelado: { texto: "Atendimento cancelado. Avisamos o paciente por e-mail." },
    "cancelado-sem-email": {
      texto: "Atendimento cancelado. Não conseguimos mandar o e-mail ao paciente agora.",
    },
    mudou: {
      texto: "Este agendamento mudou enquanto você olhava. Confira o status atual.",
      erro: true,
    },
    erro: { texto: "Não foi possível salvar. Tente de novo.", erro: true },
  };

export type DepsStatus = {
  ler(id: string): Promise<Agendamento | null>;
  /**
   * Grava só se o status ainda for `de`; `false` quando não é mais ou quando o banco recusa
   * a mudança. Outro erro lança.
   */
  gravar(id: string, de: StatusAgendamento, para: StatusAgendamento): Promise<boolean>;
  /** O e-mail do E6 ao paciente; `false` quando não saiu. */
  avisarPaciente(agendamento: Agendamento): Promise<boolean>;
  agora(): Date;
};

/**
 * Muda o status (AL-02). A comparação com o status da tela vai na própria gravação: de dois
 * envios ao mesmo tempo, um só grava e só ele manda o e-mail.
 */
export async function mudarStatus(
  pedido: PedidoDeStatus,
  deps: DepsStatus,
): Promise<ResultadoDeStatus> {
  const { id, de, para } = pedido;
  let agendamento: Agendamento | null;
  try {
    agendamento = await deps.ler(id);
    if (!agendamento) return "nao-encontrado";
    if (!ehStatus(de) || !ehStatus(para) || agendamento.status !== de) return "mudou";
    if (de === para) return "sem-mudanca";
    if (!podeMudar(de, para, agendamento.inicio, deps.agora())) return "mudou";
    if (para === "cancelado" && !pedido.confirmado) return "confirmar";
    if (!(await deps.gravar(id, de, para))) return "mudou";
  } catch (error) {
    console.error("agenda: status não gravado", error);
    return "erro";
  }
  if (para !== "cancelado") return "atualizado";
  // Daqui em diante o cancelamento já vale: a falha do e-mail não o desfaz.
  const avisado = await deps.avisarPaciente(agendamento).catch((error) => {
    console.error("agenda: e-mail de cancelamento", error);
    return false;
  });
  return avisado ? "cancelado" : "cancelado-sem-email";
}
