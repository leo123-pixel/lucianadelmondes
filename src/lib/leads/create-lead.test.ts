import { afterEach, describe, expect, it, vi } from "vitest";
import {
  type LeadEvent,
  type LeadFormValues,
  type LeadInput,
  type LeadRow,
  createLead,
} from "./create-lead";

afterEach(() => {
  vi.restoreAllMocks();
});

const SERENE = "6f1c2d3e-4b5a-4c6d-8e7f-001122334455";
const RELY = "7a1c2d3e-4b5a-4c6d-8e7f-001122334455";
const MODEL_NAMES: Record<string, string> = { [SERENE]: "Beltone Serene", [RELY]: "Beltone Rely" };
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
        return {
          leadId: `lead-${rows.length}`,
          modelName: row.model_id ? (MODEL_NAMES[row.model_id] ?? null) : null,
        };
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

describe("leads create lead", () => {
  it("hands the notice the name whatsapp model page utm and time after saving", async () => {
    const db = memoryRepo();
    const rowsAtNotice: number[] = [];
    const onCreated = vi.fn(async (_event: LeadEvent) => {
      rowsAtNotice.push(db.rows.length);
    });
    await createLead(input(), { repo: db.repo, rateLimit: allow, now: db.now, onCreated });

    expect(onCreated).toHaveBeenCalledTimes(1);
    expect(rowsAtNotice).toEqual([1]);
    expect(onCreated.mock.calls[0][0]).toEqual({
      leadId: "lead-1",
      name: "Maria Aparecida",
      whatsapp: "67999991234",
      modelName: "Beltone Serene",
      source: "vitrine_modelo",
      pagePath: "/aparelhos-auditivos/beltone-serene",
      utm: { utm_source: "google", utm_campaign: "aparelhos" },
      createdAt: "2026-12-13T15:00:00.000Z",
    });

    const semModelo = memoryRepo();
    const aviso = vi.fn(async (_event: LeadEvent) => {});
    await createLead(input({ values: { ...values, modelId: "" } }), {
      repo: semModelo.repo,
      rateLimit: allow,
      now: semModelo.now,
      onCreated: aviso,
    });
    expect(aviso.mock.calls[0][0].modelName).toBeNull();
  });

  it("sends no notice for a bot or a duplicate", async () => {
    const db = memoryRepo();
    const onCreated = vi.fn(async (_event: LeadEvent) => {});
    const deps = { repo: db.repo, rateLimit: allow, now: db.now, onCreated };

    expect(await createLead(input({ isBot: true }), deps)).toEqual({
      status: "success",
      message: CONFIRMATION,
    });
    expect(onCreated).not.toHaveBeenCalled();

    await createLead(input(), deps);
    db.advance(60 * 60 * 1000);
    expect(await createLead(input(), deps)).toEqual({ status: "success", message: CONFIRMATION });
    expect(db.rows).toHaveLength(1);
    expect(onCreated).toHaveBeenCalledTimes(1);

    // O banco também pode achar o repetido (envios ao mesmo tempo) e não gravar.
    const corrida = vi.fn(async (_event: LeadEvent) => {});
    const state = await createLead(input(), {
      repo: {
        existsSince: async () => false,
        insert: async () => null,
      },
      rateLimit: allow,
      now: db.now,
      onCreated: corrida,
    });
    expect(state).toEqual({ status: "success", message: CONFIRMATION });
    expect(corrida).not.toHaveBeenCalled();
  });

  it("returns the same success when the notice fails", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const db = memoryRepo();
    const state = await createLead(input(), {
      repo: db.repo,
      rateLimit: allow,
      now: db.now,
      onCreated: async () => {
        throw new Error("envio fora");
      },
    });
    expect(state).toEqual({ status: "success", message: CONFIRMATION });
    expect(db.rows).toHaveLength(1);
  });

  it("names the model saved with the lead and never sem modelo for a chosen model", async () => {
    // O nome vem da mesma chamada que grava (insert_lead): não há segunda leitura que possa
    // falhar e transformar um modelo escolhido em "sem modelo escolhido".
    const onCreated = vi.fn(async (_event: LeadEvent) => {});
    const repo = {
      existsSince: async () => false,
      insert: vi.fn(async (row: LeadRow) => ({
        leadId: "b7d1c2e3-0000-4000-8000-000000000001",
        modelName: row.model_id === SERENE ? "Beltone Serene" : null,
      })),
    };
    await createLead(input(), { repo, rateLimit: allow, onCreated });
    expect(repo.insert.mock.calls[0][0].model_id).toBe(SERENE);
    expect(onCreated.mock.calls[0][0]).toMatchObject({
      leadId: "b7d1c2e3-0000-4000-8000-000000000001",
      modelName: "Beltone Serene",
    });
  });
});
