import { afterEach, describe, expect, it, vi } from "vitest";
import { type LeadFormValues, type LeadInput, type LeadRow, createLead } from "./create-lead";

afterEach(() => {
  vi.restoreAllMocks();
});

const SERENE = "6f1c2d3e-4b5a-4c6d-8e7f-001122334455";
const RELY = "7a1c2d3e-4b5a-4c6d-8e7f-001122334455";
const CONFIRMATION = "Recebemos seu contato. A Plenitude vai falar com você pelo WhatsApp.";

/** Banco de mentira: guarda as linhas com a hora em que entraram. */
function memoryRepo() {
  const rows: (LeadRow & { created_at: Date })[] = [];
  let clock = new Date("2026-12-13T15:00:00Z");
  return {
    rows,
    now: () => clock,
    advance: (ms: number) => {
      clock = new Date(clock.getTime() + ms);
    },
    repo: {
      existsSince: async (whatsapp: string, modelId: string | null, since: Date) =>
        rows.some(
          (r) => r.whatsapp === whatsapp && r.model_id === modelId && r.created_at >= since,
        ),
      insert: async (row: LeadRow) => {
        rows.push({ ...row, created_at: clock });
      },
    },
  };
}

const values: LeadFormValues = {
  name: "Maria Aparecida",
  whatsapp: "(67) 99999-1234",
  modelId: SERENE,
  consent: true,
};

function input(over: Partial<LeadInput> = {}): LeadInput {
  return {
    values,
    isBot: false,
    source: "vitrine_modelo",
    pagePath: "/aparelhos-auditivos/beltone-serene",
    utm: { utm_source: "google", utm_campaign: "aparelhos" },
    ip: "200.1.2.3",
    ...over,
  };
}

const allow = async () => ({ allowed: true });

describe("create lead", () => {
  it("saves every field with status novo and confirms", async () => {
    const db = memoryRepo();
    const rateLimit = vi.fn(allow);
    const state = await createLead(input(), { repo: db.repo, rateLimit, now: db.now });
    expect(state).toEqual({ status: "success", message: CONFIRMATION });
    expect(db.rows).toEqual([
      {
        name: "Maria Aparecida",
        whatsapp: "67999991234",
        model_id: SERENE,
        source: "vitrine_modelo",
        page_path: "/aparelhos-auditivos/beltone-serene",
        utm: { utm_source: "google", utm_campaign: "aparelhos" },
        consent_at: "2026-12-13T15:00:00.000Z",
        consent_version: "2026-12-10",
        status: "novo",
        created_at: db.now(),
      },
    ]);
    expect(rateLimit).toHaveBeenCalledWith("lead:200.1.2.3", { windowSeconds: 3600, max: 5 });
  });

  it("saves a lead without a model when none was chosen", async () => {
    const db = memoryRepo();
    for (const modelId of ["", "nao-e-um-id"]) {
      db.advance(25 * 60 * 60 * 1000);
      await createLead(input({ values: { ...values, modelId } }), {
        repo: db.repo,
        rateLimit: allow,
        now: db.now,
      });
    }
    expect(db.rows.map((r) => r.model_id)).toEqual([null, null]);
  });

  it("without consent saves nothing and asks for it", async () => {
    const db = memoryRepo();
    const rateLimit = vi.fn(allow);
    const state = await createLead(input({ values: { ...values, consent: false } }), {
      repo: db.repo,
      rateLimit,
      now: db.now,
    });
    expect(state).toEqual({
      status: "invalid",
      errors: { consent: "Para enviar, aceite a política de privacidade." },
      values: { ...values, consent: false },
    });
    expect(db.rows).toEqual([]);
    // Envio recusado na validação não conta para o limite.
    expect(rateLimit).not.toHaveBeenCalled();
  });

  it("with the honeypot filled saves nothing and confirms", async () => {
    const db = memoryRepo();
    const rateLimit = vi.fn(allow);
    const state = await createLead(input({ isBot: true }), {
      repo: db.repo,
      rateLimit,
      now: db.now,
    });
    expect(state).toEqual({ status: "success", message: CONFIRMATION });
    expect(db.rows).toEqual([]);
    expect(rateLimit).not.toHaveBeenCalled();
  });

  it("over the limit saves nothing and says so", async () => {
    const db = memoryRepo();
    const state = await createLead(input(), {
      repo: db.repo,
      rateLimit: async () => ({ allowed: false }),
      now: db.now,
    });
    expect(state).toEqual({
      status: "rate_limited",
      message: "Muitas tentativas. Tente de novo mais tarde ou fale conosco pelo WhatsApp.",
      values,
    });
    expect(db.rows).toEqual([]);
  });

  it("keeps one lead for the same whatsapp and model within a day", async () => {
    const db = memoryRepo();
    const deps = { repo: db.repo, rateLimit: allow, now: db.now };
    const send = (over: Partial<LeadFormValues> = {}) =>
      createLead(input({ values: { ...values, ...over } }), deps);

    expect(await send()).toEqual({ status: "success", message: CONFIRMATION });
    db.advance(23 * 60 * 60 * 1000);
    // Mesmo número escrito de outro jeito, mesmo modelo, 23 h depois: a mesma confirmação.
    expect(await send({ whatsapp: "67 99999 1234", name: "Maria" })).toEqual({
      status: "success",
      message: CONFIRMATION,
    });
    expect(db.rows).toHaveLength(1);
    // Outro modelo no mesmo dia: lead novo.
    await send({ modelId: RELY });
    expect(db.rows).toHaveLength(2);
    // O mesmo modelo depois de 24 h da primeira: lead novo.
    db.advance(2 * 60 * 60 * 1000);
    await send();
    expect(db.rows.map((r) => r.model_id)).toEqual([SERENE, RELY, SERENE]);
  });

  it("keeps the typed values when saving fails", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const db = memoryRepo();
    const state = await createLead(input(), {
      repo: {
        existsSince: async () => false,
        insert: async () => {
          throw new Error("connection refused");
        },
      },
      rateLimit: allow,
      now: db.now,
    });
    expect(state).toEqual({
      status: "error",
      message: "Não conseguimos enviar agora. Tente de novo ou fale conosco pelo WhatsApp.",
      values,
    });
  });
});
