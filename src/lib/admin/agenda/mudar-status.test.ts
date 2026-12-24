import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Mail } from "@/lib/email/mailer";
import { SITE } from "@/content/site";
import { notifyCancelledByClinic } from "@/lib/notifications/notify";
import type { Agendamento } from "./leitura";
import { type DepsStatus, mudarStatus, type PedidoDeStatus } from "./mudar-status";
import type { StatusAgendamento } from "./status";

const AGORA = new Date("2026-12-22T15:00:00Z");
const MARIA: Agendamento = {
  id: "11111111-1111-4111-8111-111111111111",
  inicio: "2026-12-23T14:00:00Z",
  fim: "2026-12-23T14:40:00Z",
  status: "pendente",
  modalidade: "presencial",
  tipo: "Avaliação auditiva",
  nome: "Maria Alves",
  whatsapp: "67991272015",
  email: "maria@teste.local",
  modelo: null,
  origem: null,
};

/** O banco numa variável, com a gravação condicionada, e o e-mail do E6 com envio simulado. */
function cenario(
  extra: Partial<Agendamento> = {},
  opcoes: { emailFora?: boolean; bancoFora?: boolean } = {},
) {
  const salvo = { ...MARIA, ...extra };
  const enviados: Mail[] = [];
  const gravacoes: StatusAgendamento[] = [];
  const deps: DepsStatus = {
    ler: async (id) => (id === salvo.id ? { ...salvo } : null),
    async gravar(_id, de, para) {
      if (opcoes.bancoFora) throw new Error("banco fora");
      if (salvo.status !== de) return false;
      salvo.status = para;
      gravacoes.push(para);
      return true;
    },
    avisarPaciente: async (a) =>
      (
        await notifyCancelledByClinic(
          {
            appointmentId: a.id,
            typeName: a.tipo,
            modality: a.modalidade,
            startsAt: a.inicio,
            name: a.nome,
            email: a.email,
          },
          {
            mailer: {
              async send(mail) {
                if (opcoes.emailFora) return { ok: false, reason: "timeout" };
                enviados.push(mail);
                return { ok: true, id: "id-1" };
              },
            },
            settings: async () => ({
              ...SITE,
              notification_email: "avisos@clinica.test",
              reschedule_deadline_hours: 24,
            }),
            siteUrl: "https://plenitude.test",
            now: () => AGORA,
          },
        )
      ).emailSent,
    agora: () => AGORA,
  };
  const pedir = (de: string, para: string, outros: Partial<PedidoDeStatus> = {}) =>
    mudarStatus({ id: MARIA.id, de, para, confirmado: false, ...outros }, deps);
  return { salvo, enviados, gravacoes, pedir };
}

const avisos = vi.spyOn(console, "warn");

describe("mudarStatus", () => {
  beforeEach(() => {
    avisos.mockReset();
    vi.spyOn(console, "info").mockImplementation(() => {});
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  it("saves a valid change and says status atualizado", async () => {
    const c = cenario();
    expect(await c.pedir("pendente", "confirmado")).toBe("atualizado");
    expect(c.salvo.status).toBe("confirmado");
    expect(c.enviados).toEqual([]);
  });

  it("asks before cancelling and saves nothing yet", async () => {
    const c = cenario();
    expect(await c.pedir("pendente", "cancelado")).toBe("confirmar");
    expect(c.gravacoes).toEqual([]);
  });

  it("cancels and emails only the patient", async () => {
    const c = cenario();
    expect(await c.pedir("pendente", "cancelado", { confirmado: true })).toBe("cancelado");
    expect(c.salvo.status).toBe("cancelado");
    expect(c.enviados.map((m) => m.to)).toEqual(["maria@teste.local"]);
    expect(c.enviados[0].subject).toContain("Agendamento cancelado: Avaliação auditiva");
  });

  it("refuses when the saved status is no longer the one on the screen", async () => {
    const c = cenario({ status: "cancelado" });
    expect(await c.pedir("pendente", "confirmado")).toBe("mudou");
    expect(c.salvo.status).toBe("cancelado");
  });

  it("refuses a change outside the list or before the start", async () => {
    const c = cenario({ status: "confirmado" });
    expect(await c.pedir("confirmado", "pendente")).toBe("mudou");
    expect(await c.pedir("confirmado", "realizado")).toBe("mudou");
    expect(await c.pedir("confirmado", "qualquer")).toBe("mudou");
    expect(c.gravacoes).toEqual([]);
  });

  it("does nothing when the chosen status is the current one", async () => {
    const c = cenario();
    expect(await c.pedir("pendente", "pendente")).toBe("sem-mudanca");
    expect(c.gravacoes).toEqual([]);
  });

  it("answers not found for an appointment that no longer exists", async () => {
    expect(await cenario().pedir("pendente", "confirmado", { id: "outro" })).toBe("nao-encontrado");
  });

  it("keeps the cancellation and logs when the email fails", async () => {
    const c = cenario({}, { emailFora: true });
    expect(await c.pedir("pendente", "cancelado", { confirmado: true })).toBe(
      "cancelado-sem-email",
    );
    expect(c.salvo.status).toBe("cancelado");
    expect(avisos).toHaveBeenCalledWith(`[email] cancelamento ${MARIA.id} falhou: timeout`);
  });

  it("keeps the cancellation when the patient has no email", async () => {
    const c = cenario({ email: null });
    expect(await c.pedir("pendente", "cancelado", { confirmado: true })).toBe(
      "cancelado-sem-email",
    );
    expect(c.salvo.status).toBe("cancelado");
    expect(c.enviados).toEqual([]);
    expect(avisos).toHaveBeenCalledWith(`[email] cancelamento ${MARIA.id} falhou: sem-email`);
  });

  it("with the database down says it could not save", async () => {
    const c = cenario({}, { bancoFora: true });
    expect(await c.pedir("pendente", "cancelado", { confirmado: true })).toBe("erro");
    expect(c.salvo.status).toBe("pendente");
    expect(c.enviados).toEqual([]);
  });

  it("saves once when sent twice", async () => {
    const c = cenario();
    const respostas = await Promise.all([
      c.pedir("pendente", "cancelado", { confirmado: true }),
      c.pedir("pendente", "cancelado", { confirmado: true }),
    ]);
    expect(respostas.sort()).toEqual(["cancelado", "mudou"]);
    expect(c.gravacoes).toEqual(["cancelado"]);
    expect(c.enviados).toHaveLength(1);
  });
});
