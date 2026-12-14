// @vitest-environment node
import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { AgendaReader } from "@/lib/booking/free-times";

vi.mock("server-only", () => ({}));
const reader = vi.hoisted(() => ({ current: null as AgendaReader | null }));
vi.mock("@/lib/booking/repository", () => ({
  serviceAgendaReader: () => reader.current,
}));

const { GET } = await import("./route");

const request = (query: string) => new NextRequest(`http://localhost/api/horarios${query}`);

const TYPE = {
  id: "t1",
  slug: "avaliacao-auditiva",
  name: "Avaliação auditiva",
  durationMinutes: 60,
  bufferMinutes: 0,
  allowsPresential: true,
  allowsTeleconsult: true,
  isActive: true,
  bookableOnline: true,
};

describe("horarios route", () => {
  beforeEach(() => {
    reader.current = null;
  });

  it("answers 503 when the agenda is unavailable", async () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    reader.current = {
      config: async () => {
        throw new Error("timeout");
      },
      busy: async () => ({ blocks: [], appointments: [], externalBusy: [] }),
    };
    const response = await GET(request("?tipo=avaliacao-auditiva"));
    expect(response.status).toBe(503);
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(await response.json()).toEqual({
      error:
        "Não conseguimos carregar os horários agora. Tente de novo ou fale com a clínica pelo WhatsApp.",
    });
    spy.mockRestore();
  });

  it("answers the free days without cache", async () => {
    const busy = vi.fn(async () => ({ blocks: [], appointments: [], externalBusy: [] }));
    reader.current = {
      config: async (slug) => ({
        type: slug === TYPE.slug ? TYPE : null,
        settings: { slotStepMinutes: 60, minNoticeHours: 0, horizonDays: 30 },
        // Todos os dias, das 08:00 às 10:00 de Campo Grande.
        rules: [0, 1, 2, 3, 4, 5, 6].map((weekday) => ({
          weekday,
          startTime: "08:00",
          endTime: "10:00",
          validFrom: null,
          validTo: null,
        })),
      }),
      busy,
    };
    const response = await GET(request("?tipo=avaliacao-auditiva"));
    expect(response.status).toBe(200);
    expect(response.headers.get("cache-control")).toBe("no-store");
    const body = (await response.json()) as { days: { date: string; times: string[] }[] };
    expect(Object.keys(body)).toEqual(["days"]);
    expect(body.days.length).toBeGreaterThan(25);
    for (const day of body.days) {
      expect(Object.keys(day)).toEqual(["date", "times"]);
      expect(day.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      for (const time of day.times) expect(time).toMatch(/^\d{4}-\d{2}-\d{2}T(12|13):00:00\.000Z$/);
    }

    const unknown = await GET(request("?tipo=nao-existe"));
    expect(await unknown.json()).toEqual({ days: [] });
    const missing = await GET(request(""));
    expect(await missing.json()).toEqual({ days: [] });
  });
});
