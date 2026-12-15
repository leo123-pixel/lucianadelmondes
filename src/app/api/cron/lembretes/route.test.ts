// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { ClaimedReminder } from "@/lib/notifications/lembretes";

vi.mock("server-only", () => ({}));
const SECRET = "s".repeat(40);
const ENV: { CRON_SECRET: string | undefined; EMAIL_FROM: string; MAILPIT_URL: string } = {
  CRON_SECRET: SECRET,
  EMAIL_FROM: "Plenitude <nao-responda@plenitude.test>",
  MAILPIT_URL: "http://127.0.0.1:54324",
};
vi.mock("@/env", () => ({ getServerEnv: () => ENV }));
const db = vi.hoisted(() => ({
  claims: [] as { from: string; to: string }[],
  rows: [] as ClaimedReminder[],
  fail: false,
}));
vi.mock("@/lib/notifications/repository", () => ({
  serviceReminderRepository: () => ({
    async claim(from: Date, to: Date) {
      db.claims.push({ from: from.toISOString(), to: to.toISOString() });
      if (db.fail) throw new Error("connection refused");
      return db.rows;
    },
    async release() {
      return true;
    },
  }),
}));
const sent = vi.hoisted(() => [] as { to: string; subject: string }[]);
vi.mock("@/lib/email/mailer", () => ({
  createMailer: () => ({
    async send(mail: { to: string; subject: string }) {
      sent.push({ to: mail.to, subject: mail.subject });
      return { ok: true, id: `id-${sent.length}` };
    },
  }),
}));
vi.mock("@/lib/notifications/settings", async () => {
  const { SITE } = await import("@/content/site");
  return {
    emailSettings: async () => ({
      ...SITE,
      notification_email: "avisos@clinica.test",
      reschedule_deadline_hours: 24,
    }),
  };
});

const { GET } = await import("./route");

const request = (authorization?: string) =>
  new Request("http://localhost/api/cron/lembretes", {
    headers: authorization === undefined ? {} : { authorization },
  });

const ROW: ClaimedReminder = {
  id: "a1",
  startsAt: "2026-12-16T14:00:00+00:00",
  endsAt: "2026-12-16T14:40:00+00:00",
  claimedAt: "2026-12-15T14:00:00.123456+00:00",
  modality: "presencial",
  typeName: "Avaliação auditiva",
  name: "Maria da Silva",
  email: "maria@teste.local",
};

describe("cron lembretes", () => {
  beforeEach(() => {
    ENV.CRON_SECRET = SECRET;
    db.claims = [];
    db.rows = [ROW];
    db.fail = false;
    sent.length = 0;
  });

  it("answers 401 without the header a wrong secret or no secret", async () => {
    const casos: { secret: string | undefined; header: string | undefined }[] = [
      { secret: SECRET, header: undefined },
      { secret: SECRET, header: `Bearer ${"x".repeat(40)}` },
      { secret: SECRET, header: SECRET },
      { secret: SECRET, header: `Bearer ${SECRET}x` },
      { secret: undefined, header: "Bearer undefined" },
      { secret: undefined, header: "Bearer " },
      { secret: undefined, header: undefined },
    ];
    for (const caso of casos) {
      ENV.CRON_SECRET = caso.secret;
      const response = await GET(request(caso.header));
      expect(response.status, JSON.stringify(caso)).toBe(401);
      expect(await response.json()).toEqual({ error: "unauthorized" });
      expect(response.headers.get("cache-control")).toBe("no-store");
    }
    // Nada lido no banco, nada enviado.
    expect(db.claims).toEqual([]);
    expect(sent).toEqual([]);
  });

  it("answers 200 with the count sent", async () => {
    const response = await GET(request(`Bearer ${SECRET}`));
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ sent: 1 });
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(db.claims).toHaveLength(1);
    expect(sent).toEqual([
      { to: "maria@teste.local", subject: "Lembrete: Avaliação auditiva amanhã, às 10:00" },
    ]);
  });

  it("answers 500 without data when the database fails", async () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    db.fail = true;
    const response = await GET(request(`Bearer ${SECRET}`));
    expect(response.status).toBe(500);
    expect(await response.json()).toEqual({ error: "unavailable" });
    expect(sent).toEqual([]);
    expect(JSON.stringify(spy.mock.calls)).not.toContain("connection refused");
    spy.mockRestore();
  });
});
