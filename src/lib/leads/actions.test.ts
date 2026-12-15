import { beforeEach, describe, expect, it, vi } from "vitest";

const createLead = vi.fn();
vi.mock("./create-lead", () => ({ createLead }));
vi.mock("./repository", () => ({ serviceLeadRepository: () => ({ repo: "service" }) }));
const ENV = {
  NEXT_PUBLIC_SITE_URL: "https://plenitude.test",
  MAILPIT_URL: "http://127.0.0.1:54324",
  EMAIL_FROM: "Plenitude <nao-responda@plenitude.test>",
};
vi.mock("@/env", () => ({ getServerEnv: () => ENV }));
const MAILER = { send: vi.fn() };
const createMailer = vi.fn((_env: unknown) => MAILER);
vi.mock("@/lib/email/mailer", () => ({ createMailer }));
const SETTINGS = { notification_email: "avisos@clinica.test" };
const emailSettings = vi.fn(async () => SETTINGS);
vi.mock("@/lib/notifications/settings", () => ({ emailSettings }));
const notifyLead = vi.fn(async (..._args: unknown[]) => {});
vi.mock("@/lib/notifications/notify", () => ({ notifyLead }));
vi.mock("next/headers", () => ({
  headers: async () => new Headers({ "x-forwarded-for": "200.1.2.3, 10.0.0.1" }),
}));

const { submitLead } = await import("./actions");

function form(fields: Record<string, string>): FormData {
  const data = new FormData();
  for (const [key, value] of Object.entries(fields)) data.append(key, value);
  return data;
}

beforeEach(() => {
  createLead.mockReset();
  createLead.mockResolvedValue({ status: "success", message: "ok" });
});

describe("lead action", () => {
  it("passes the hidden fields and the ip to create lead", async () => {
    const state = await submitLead(
      { status: "idle" },
      form({
        name: "Maria",
        whatsapp: "67999991234",
        model_id: "6f1c2d3e-4b5a-4c6d-8e7f-001122334455",
        consent: "on",
        source: "lp_aparelhos",
        page_path: "/lp/aparelhos-auditivos",
        website: "",
        utm_source: "google",
        utm_medium: "cpc",
        utm_campaign: "aparelhos",
        utm_term: "aparelho auditivo",
        utm_content: "anuncio-1",
      }),
    );
    expect(state).toEqual({ status: "success", message: "ok" });
    expect(createLead).toHaveBeenCalledOnce();
    const [input, deps] = createLead.mock.calls[0] ?? [];
    expect(input).toEqual({
      values: {
        name: "Maria",
        whatsapp: "67999991234",
        modelId: "6f1c2d3e-4b5a-4c6d-8e7f-001122334455",
        consent: true,
      },
      isBot: false,
      source: "lp_aparelhos",
      pagePath: "/lp/aparelhos-auditivos",
      utm: {
        utm_source: "google",
        utm_medium: "cpc",
        utm_campaign: "aparelhos",
        utm_term: "aparelho auditivo",
        utm_content: "anuncio-1",
      },
      ip: "200.1.2.3",
    });
    expect(deps.repo).toEqual({ repo: "service" });
  });

  it("drops utm keys outside the list and distrusts the hidden fields", async () => {
    await submitLead(
      { status: "idle" },
      form({
        name: "Maria",
        whatsapp: "67999991234",
        source: "admin",
        page_path: "//evil.example/x",
        website: "https://spam.example",
        utm_source: "google",
        utm_id: "123",
        utm_foo: "bar",
        gclid: "abc",
      }),
    );
    const [input] = createLead.mock.calls[0] ?? [];
    expect(input.utm).toEqual({ utm_source: "google" });
    expect(input.source).toBe("site");
    expect(input.pagePath).toBeNull();
    expect(input.isBot).toBe(true);
    // Sem a caixa marcada, o aceite chega falso.
    expect(input.values.consent).toBe(false);
    expect(input.values.modelId).toBe("");
  });

  it("passes the clinic notice built from the server env", async () => {
    await submitLead({ status: "idle" }, form({ name: "Maria", whatsapp: "67999991234" }));
    const [, deps] = createLead.mock.calls[0] ?? [];
    const event = { name: "Maria" };
    await deps.onCreated(event);

    expect(notifyLead).toHaveBeenCalledOnce();
    const [sent, notifyDeps] = notifyLead.mock.calls[0] as [
      unknown,
      { mailer: unknown; settings: () => Promise<unknown>; siteUrl: string; now: () => Date },
    ];
    expect(sent).toBe(event);
    expect(createMailer).toHaveBeenCalledWith(ENV);
    expect(notifyDeps.mailer).toBe(MAILER);
    await expect(notifyDeps.settings()).resolves.toBe(SETTINGS);
    expect(notifyDeps.siteUrl).toBe("https://plenitude.test");
    expect(notifyDeps.now()).toBeInstanceOf(Date);
  });
});
