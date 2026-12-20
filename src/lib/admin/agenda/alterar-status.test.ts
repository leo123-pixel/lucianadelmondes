import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SITE } from "@/content/site";
import type { Mail, SendResult } from "@/lib/email/mailer";
import {
  type CancelledByClinicNotice,
  type NotifyDeps,
  notifyCancelledByClinic,
} from "@/lib/notifications/notify";
import {
  type AlterarStatusDeps,
  type AtendimentoParaAviso,
  type RespostaMudanca,
  alterarStatus,
} from "./alterar-status";

const ID = "5c0e7a1b-2d3f-4a5b-8c6d-7e8f9a0b1c2d";
// Quinta, 14 de janeiro de 2027, 10:00 em Campo Grande.
const ATENDIMENTO: AtendimentoParaAviso = {
  appointmentId: ID,
  name: "Maria da Silva",
  email: "maria@teste.local",
  typeName: "Avaliação auditiva",
  modality: "presencial",
  startsAt: "2027-01-14T14:00:00.000Z",
};

const MSG = {
  atualizado: "Status atualizado.",
  cancelado: "Atendimento cancelado. Avisamos o paciente por e-mail.",
  semEmail: "Atendimento cancelado. Não conseguimos mandar o e-mail ao paciente agora.",
  mudou: "Este agendamento mudou enquanto você olhava. Confira o status atual.",
  erro: "Não foi possível salvar. Tente de novo.",
  naoEncontrado: "Agendamento não encontrado.",
  escolha: "Escolha o novo status.",
};

/** Banco falso: guarda o status e responde como a RPC change_appointment_status. */
function bancoFalso(statusInicial: string | null, atendimento = ATENDIMENTO) {
  let status = statusInicial;
  const gravacoes: string[] = [];
  const avisos: CancelledByClinicNotice[] = [];
  const deps: AlterarStatusDeps = {
    async mudarStatus(id, de, para): Promise<RespostaMudanca> {
      if (id !== ID || status === null) return { status: "not_found" };
      if (status === para) return { status: "same" };
      if (status !== de) return { status: "changed", atual: status as never };
      status = para;
      gravacoes.push(para);
      return { status: "ok" };
    },
    async carregar(id) {
      return id === ID && status !== null ? atendimento : null;
    },
    async avisarCancelamento(aviso) {
      avisos.push(aviso);
      return { emailSent: true };
    },
  };
  return { deps, gravacoes, avisos, atual: () => status };
}

/** Liga o aviso ao notifyCancelledByClinic de verdade, com uma caixa que responde `resposta`. */
function comEmailDeVerdade(deps: AlterarStatusDeps, resposta: SendResult) {
  const enviados: Mail[] = [];
  const notifyDeps: NotifyDeps = {
    mailer: {
      async send(mail) {
        enviados.push(mail);
        return resposta;
      },
    },
    settings: async () => ({
      ...SITE,
      email: "recepcao@clinica.test",
      notification_email: "avisos@clinica.test",
      reschedule_deadline_hours: 24,
    }),
    siteUrl: "https://plenitude.test",
    now: () => new Date("2027-01-10T12:00:00.000Z"),
  };
  deps.avisarCancelamento = (aviso) => notifyCancelledByClinic(aviso, notifyDeps);
  return enviados;
}

beforeEach(() => {
  vi.spyOn(console, "info").mockImplementation(() => {});
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("alterarStatus", () => {
  it("saves a valid change and says status atualizado", async () => {
    const banco = bancoFalso("pendente");
    await expect(
      alterarStatus({ id: ID, de: "pendente", para: "confirmado" }, banco.deps),
    ).resolves.toEqual({ status: "ok", message: MSG.atualizado, atual: "confirmado" });
    expect(banco.atual()).toBe("confirmado");
    expect(banco.gravacoes).toEqual(["confirmado"]);
    // Nenhuma outra mudança manda e-mail (AD-045, 4).
    expect(banco.avisos).toEqual([]);

    const passado = bancoFalso("confirmado");
    await expect(
      alterarStatus({ id: ID, de: "confirmado", para: "faltou" }, passado.deps),
    ).resolves.toEqual({ status: "ok", message: MSG.atualizado, atual: "faltou" });
    expect(passado.avisos).toEqual([]);
  });

  it("asks to confirm before cancelling", async () => {
    const banco = bancoFalso("confirmado");
    await expect(
      alterarStatus({ id: ID, de: "confirmado", para: "cancelado" }, banco.deps),
    ).resolves.toEqual({
      status: "confirmar",
      message:
        "Cancelar o atendimento de Maria da Silva em quinta-feira, 14 de janeiro às 10:00? O paciente recebe um e-mail avisando.",
    });
    // Sem a confirmação, nada é gravado e nenhum e-mail sai.
    expect(banco.atual()).toBe("confirmado");
    expect(banco.avisos).toEqual([]);
  });

  it("cancels and sends the patient the cancellation email", async () => {
    const banco = bancoFalso("confirmado");
    const enviados = comEmailDeVerdade(banco.deps, { ok: true, id: "m-1" });
    await expect(
      alterarStatus({ id: ID, de: "confirmado", para: "cancelado", confirmado: true }, banco.deps),
    ).resolves.toEqual({ status: "ok", message: MSG.cancelado, atual: "cancelado" });
    expect(banco.atual()).toBe("cancelado");
    expect(enviados).toHaveLength(1);
    expect(enviados[0].to).toBe("maria@teste.local");
    expect(enviados[0].subject).toMatch(/^Agendamento cancelado: Avaliação auditiva, /);
  });

  it("sends no email again when the same cancellation arrives twice", async () => {
    const banco = bancoFalso("confirmado");
    const entrada = { id: ID, de: "confirmado", para: "cancelado", confirmado: true };
    await alterarStatus(entrada, banco.deps);
    const segunda = await alterarStatus(entrada, banco.deps);
    expect(segunda).toEqual({ status: "ok", message: MSG.atualizado, atual: "cancelado" });
    expect(banco.gravacoes).toEqual(["cancelado"]);
    expect(banco.avisos).toHaveLength(1);
  });

  it("keeps the cancellation and logs a failed email", async () => {
    const banco = bancoFalso("pendente");
    comEmailDeVerdade(banco.deps, { ok: false, reason: "validation_error" });
    await expect(
      alterarStatus({ id: ID, de: "pendente", para: "cancelado", confirmado: true }, banco.deps),
    ).resolves.toEqual({ status: "ok", message: MSG.semEmail, atual: "cancelado" });
    expect(banco.atual()).toBe("cancelado");
    expect(vi.mocked(console.warn).mock.calls.map((c) => c.join(" "))).toContain(
      `[email] cancelamento ${ID} falhou: validation_error`,
    );
  });

  it("counts a patient without email as a failed email", async () => {
    const banco = bancoFalso("pendente", { ...ATENDIMENTO, email: null });
    const enviados = comEmailDeVerdade(banco.deps, { ok: true, id: "m-2" });
    await expect(
      alterarStatus({ id: ID, de: "pendente", para: "cancelado", confirmado: true }, banco.deps),
    ).resolves.toEqual({ status: "ok", message: MSG.semEmail, atual: "cancelado" });
    expect(banco.atual()).toBe("cancelado");
    expect(enviados).toEqual([]);
    expect(vi.mocked(console.warn).mock.calls.map((c) => c.join(" "))).toContain(
      `[email] cancelamento ${ID} falhou: sem_email`,
    );
  });

  it("keeps the cancellation when loading or notifying throws", async () => {
    const banco = bancoFalso("pendente");
    banco.deps.avisarCancelamento = async () => {
      throw new Error("caiu");
    };
    await expect(
      alterarStatus({ id: ID, de: "pendente", para: "cancelado", confirmado: true }, banco.deps),
    ).resolves.toEqual({ status: "ok", message: MSG.semEmail, atual: "cancelado" });
    expect(banco.atual()).toBe("cancelado");
    expect(vi.mocked(console.warn).mock.calls.map((c) => c.join(" "))).toContain(
      `[email] cancelamento ${ID} falhou: Error`,
    );
  });

  it("shows the recorded status when it changed elsewhere", async () => {
    const banco = bancoFalso("cancelado");
    await expect(
      alterarStatus({ id: ID, de: "pendente", para: "confirmado" }, banco.deps),
    ).resolves.toEqual({ status: "changed", message: MSG.mudou, atual: "cancelado" });
    expect(banco.atual()).toBe("cancelado");
    expect(banco.gravacoes).toEqual([]);
  });

  it("says agendamento nao encontrado for a missing appointment", async () => {
    const banco = bancoFalso(null);
    await expect(
      alterarStatus({ id: ID, de: "pendente", para: "confirmado" }, banco.deps),
    ).resolves.toEqual({ status: "not_found", message: MSG.naoEncontrado });
    await expect(
      alterarStatus({ id: ID, de: "pendente", para: "cancelado" }, banco.deps),
    ).resolves.toEqual({ status: "not_found", message: MSG.naoEncontrado });
  });

  it("says nao foi possivel salvar when the database fails", async () => {
    const banco = bancoFalso("pendente");
    banco.deps.mudarStatus = async () => {
      throw new Error("conexão recusada");
    };
    await expect(
      alterarStatus({ id: ID, de: "pendente", para: "confirmado" }, banco.deps),
    ).resolves.toEqual({ status: "error", message: MSG.erro });
    await expect(
      alterarStatus({ id: ID, de: "pendente", para: "cancelado", confirmado: true }, banco.deps),
    ).resolves.toEqual({ status: "error", message: MSG.erro });
    expect(banco.atual()).toBe("pendente");
    expect(banco.avisos).toEqual([]);
  });

  it("with an empty choice saves nothing", async () => {
    const banco = bancoFalso("pendente");
    let chamadas = 0;
    const mudar = banco.deps.mudarStatus;
    banco.deps.mudarStatus = async (...args) => {
      chamadas++;
      return mudar(...args);
    };
    await expect(alterarStatus({ id: ID, de: "pendente", para: "" }, banco.deps)).resolves.toEqual({
      status: "invalid",
      message: MSG.escolha,
    });
    await expect(
      alterarStatus({ id: ID, de: "pendente", para: "  ", confirmado: true }, banco.deps),
    ).resolves.toEqual({ status: "invalid", message: MSG.escolha });
    expect(chamadas).toBe(0);
    expect(banco.gravacoes).toEqual([]);
    expect(banco.avisos).toEqual([]);
    expect(banco.atual()).toBe("pendente");
  });

  it("refuses an unknown status without touching the database", async () => {
    const banco = bancoFalso("pendente");
    await expect(
      alterarStatus({ id: ID, de: "pendente", para: "arquivado" }, banco.deps),
    ).resolves.toEqual({ status: "error", message: MSG.erro });
    expect(banco.atual()).toBe("pendente");
  });
});
