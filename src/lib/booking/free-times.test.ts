import { describe, expect, it, vi } from "vitest";
import {
  type AgendaBusy,
  type AgendaConfig,
  AgendaUnavailable,
  type AgendaReader,
  type BookableType,
  getFreeTimes,
} from "./free-times";

const avaliacao: BookableType = {
  id: "tipo-1",
  slug: "avaliacao-auditiva",
  name: "Avaliação auditiva",
  durationMinutes: 40,
  bufferMinutes: 0,
  allowsPresential: true,
  allowsTeleconsult: true,
  isActive: true,
  bookableOnline: true,
};

const config = (type: BookableType | null = avaliacao): AgendaConfig => ({
  type,
  settings: { slotStepMinutes: 30, minNoticeHours: 0, horizonDays: 2 },
  // Terça, 08:00 a 10:00 em Campo Grande.
  rules: [
    { weekday: 2, startTime: "08:00:00", endTime: "10:00:00", validFrom: null, validTo: null },
  ],
});

const emptyBusy: AgendaBusy = { blocks: [], appointments: [], externalBusy: [] };

// Segunda, 13/01/2025, 06:00 em Campo Grande.
const now = () => new Date("2025-01-13T10:00:00Z");

function reader(cfg: AgendaConfig, busy: AgendaBusy = emptyBusy): AgendaReader {
  return { config: vi.fn(async () => cfg), busy: vi.fn(async () => busy) };
}

describe("booking free times", () => {
  it("returns only dates and start instants", async () => {
    const busy = {
      blocks: [],
      externalBusy: [],
      // O leitor pode trazer mais campos do banco; nada deles chega à saída.
      appointments: [
        {
          startsAt: "2025-01-14T12:00:00Z",
          endsAt: "2025-01-14T12:30:00Z",
          status: "confirmado",
          id: "agendamento-123",
          patientName: "Maria Sigilosa",
          whatsapp: "67999990000",
        },
      ],
    } as unknown as AgendaBusy;
    const r = reader(config(), busy);
    const result = await getFreeTimes("avaliacao-auditiva", { reader: r, now });

    // 08:00 (12:00Z) está ocupado; 08:30 encosta no fim do agendamento e 09:00 está livre.
    expect(result.days).toEqual([
      { date: "2025-01-14", times: ["2025-01-14T12:30:00.000Z", "2025-01-14T13:00:00.000Z"] },
    ]);
    for (const day of result.days) expect(Object.keys(day).sort()).toEqual(["date", "times"]);
    const json = JSON.stringify(result.days);
    expect(json).not.toMatch(/Maria|67999990000|agendamento-123|confirmado/);
    // A leitura do ocupado cobre o horizonte inteiro a partir de agora.
    expect(r.busy).toHaveBeenCalledWith(now(), new Date("2025-01-16T10:00:00Z"));
    expect(r.config).toHaveBeenCalledWith("avaliacao-auditiva");
  });

  it("returns nothing for an inactive or offline type", async () => {
    for (const type of [
      { ...avaliacao, isActive: false },
      { ...avaliacao, bookableOnline: false },
      null,
    ]) {
      const r = reader(config(type));
      const result = await getFreeTimes("qualquer", { reader: r, now });
      expect(result).toEqual({ type: null, days: [] });
      expect(r.busy).not.toHaveBeenCalled();
    }
  });

  it("throws agenda unavailable when the database fails", async () => {
    const failingConfig: AgendaReader = {
      config: async () => {
        throw new Error("timeout");
      },
      busy: async () => emptyBusy,
    };
    await expect(
      getFreeTimes("avaliacao-auditiva", { reader: failingConfig, now }),
    ).rejects.toBeInstanceOf(AgendaUnavailable);
    const failingBusy: AgendaReader = {
      config: async () => config(),
      busy: async () => {
        throw new Error("timeout");
      },
    };
    await expect(
      getFreeTimes("avaliacao-auditiva", { reader: failingBusy, now }),
    ).rejects.toBeInstanceOf(AgendaUnavailable);
  });

  it("gives the type with the free days", async () => {
    const result = await getFreeTimes("avaliacao-auditiva", { reader: reader(config()), now });
    expect(result.type).toEqual(avaliacao);
    expect(result.days.map((d) => d.date)).toEqual(["2025-01-14"]);
  });
});
