import { formatDayChip, formatTime, localDate } from "@/lib/booking/timezone";
import { logEmail } from "@/lib/email/log";
import type { CancelledByClinicNotice } from "@/lib/notifications/notify";
import { STATUS, type StatusAgendamento } from "./periodo";

/** Frases do spec (AL-02 e edge cases). A da escolha vazia não está no spec: proposta. */
export const STATUS_MESSAGES = {
  atualizado: "Status atualizado.",
  cancelado: "Atendimento cancelado. Avisamos o paciente por e-mail.",
  canceladoSemEmail: "Atendimento cancelado. Não conseguimos mandar o e-mail ao paciente agora.",
  mudou: "Este agendamento mudou enquanto você olhava. Confira o status atual.",
  erro: "Não foi possível salvar. Tente de novo.",
  naoEncontrado: "Agendamento não encontrado.",
  escolha: "Escolha o novo status.",
} as const;

/** Resposta da RPC `change_appointment_status` (migration 0028). */
export type RespostaMudanca =
  | { status: "ok" }
  | { status: "same" }
  | { status: "changed"; atual: StatusAgendamento }
  | { status: "not_found" };

export type AtendimentoParaAviso = CancelledByClinicNotice;

export type AlterarStatusDeps = {
  /** Chama a RPC; rejeita quando o banco falha. */
  mudarStatus(id: string, de: StatusAgendamento, para: StatusAgendamento): Promise<RespostaMudanca>;
  /** Paciente e atendimento para a confirmação e o e-mail; `null` quando não existe. */
  carregar(id: string): Promise<AtendimentoParaAviso | null>;
  /** O e-mail de cancelamento ao paciente (`notifyCancelledByClinic`). */
  avisarCancelamento(aviso: AtendimentoParaAviso): Promise<{ emailSent: boolean }>;
};

export type EntradaStatus = { id: string; de: string; para: string; confirmado?: boolean };

export type EstadoStatus =
  | { status: "idle" }
  | { status: "invalid"; message: string }
  | { status: "confirmar"; message: string }
  | { status: "ok"; message: string; atual: StatusAgendamento }
  | { status: "changed"; message: string; atual: StatusAgendamento }
  | { status: "not_found"; message: string }
  | { status: "error"; message: string };

function ehStatus(valor: string): valor is StatusAgendamento {
  return STATUS.includes(valor as StatusAgendamento);
}

/** "Cancelar o atendimento de <nome> em <dia> às <hora>? ..." no relógio de Campo Grande. */
export function perguntaCancelamento(nome: string, inicio: string): string {
  const dia = formatDayChip(localDate(new Date(inicio))).label;
  return `Cancelar o atendimento de ${nome} em ${dia} às ${formatTime(inicio)}? O paciente recebe um e-mail avisando.`;
}

/**
 * Muda o status pelo painel (AL-02). "Cancelado" sem `confirmado` só devolve a pergunta. O
 * banco decide se a mudança vale (status esperado `de`); o cancelamento manda o e-mail ao
 * paciente, e uma falha no e-mail não desfaz o cancelamento. Envio duplo (`same`) não manda
 * e-mail de novo.
 */
export async function alterarStatus(
  entrada: EntradaStatus,
  deps: AlterarStatusDeps,
): Promise<EstadoStatus> {
  const { id, de } = entrada;
  const para = entrada.para.trim();
  // A primeira opção do select é o status atual, sem valor: nada a gravar.
  if (para === "") return { status: "invalid", message: STATUS_MESSAGES.escolha };
  if (!ehStatus(de) || !ehStatus(para)) {
    return { status: "error", message: STATUS_MESSAGES.erro };
  }

  try {
    if (para === "cancelado" && !entrada.confirmado) {
      const atendimento = await deps.carregar(id);
      if (!atendimento) return { status: "not_found", message: STATUS_MESSAGES.naoEncontrado };
      return {
        status: "confirmar",
        message: perguntaCancelamento(atendimento.name, atendimento.startsAt),
      };
    }

    const resposta = await deps.mudarStatus(id, de, para);
    switch (resposta.status) {
      case "not_found":
        return { status: "not_found", message: STATUS_MESSAGES.naoEncontrado };
      case "changed":
        return { status: "changed", message: STATUS_MESSAGES.mudou, atual: resposta.atual };
      case "same":
        return { status: "ok", message: STATUS_MESSAGES.atualizado, atual: para };
    }
  } catch (error) {
    console.error("agenda: status não salvo", error);
    return { status: "error", message: STATUS_MESSAGES.erro };
  }

  if (para !== "cancelado") {
    return { status: "ok", message: STATUS_MESSAGES.atualizado, atual: para };
  }

  // O aviso registra cada envio no log de e-mails; aqui, só o que impede de chegar até ele.
  let emailSent = false;
  try {
    const atendimento = await deps.carregar(id);
    if (atendimento) emailSent = (await deps.avisarCancelamento(atendimento)).emailSent;
    else logEmail("cancelamento", id, { ok: false, reason: "not_found" });
  } catch (error) {
    logEmail("cancelamento", id, {
      ok: false,
      reason: error instanceof Error ? error.name : "error",
    });
  }
  return {
    status: "ok",
    message: emailSent ? STATUS_MESSAGES.cancelado : STATUS_MESSAGES.canceladoSemEmail,
    atual: "cancelado",
  };
}

/**
 * O envio do formulário "Alterar status" do painel: `id`, `de` (o status que a tela
 * mostrava), `para` e, na confirmação do cancelamento, `confirmado`. "Voltar" (`voltar`)
 * fecha a confirmação sem gravar nada.
 */
export async function alterarStatusDoFormulario(
  data: FormData,
  deps: AlterarStatusDeps,
): Promise<EstadoStatus> {
  const texto = (nome: string) => {
    const valor = data.get(nome);
    return typeof valor === "string" ? valor.trim() : "";
  };
  if (texto("voltar")) return { status: "idle" };
  return alterarStatus(
    {
      id: texto("id"),
      de: texto("de"),
      para: texto("para"),
      confirmado: texto("confirmado") === "1",
    },
    deps,
  );
}
