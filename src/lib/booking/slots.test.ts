import { describe, expect, it } from "vitest";
import { type AvailabilityRule, type FreeTimesInput, computeFreeTimes } from "./slots";

// Campo Grande é UTC-4: 08:00 local é 12:00Z.
const TUE = "2025-01-14";
const at = (local: string) => {
  const [date, time] = local.split(" ");
  const [h, m] = time.split(":").map(Number);
  const utc = new Date(`${date}T00:00:00Z`).getTime() + ((h + 4) * 60 + m) * 60_000;
  return new Date(utc).toISOString();
};
const times = (date: string, ...hhmm: string[]) => hhmm.map((t) => at(`${date} ${t}`));

const rule = (
  weekday: number,
  startTime: string,
  endTime: string,
  extra = {},
): AvailabilityRule => ({
  weekday,
  startTime,
  endTime,
  validFrom: null,
  validTo: null,
  ...extra,
});

function input(overrides: Partial<FreeTimesInput> = {}): FreeTimesInput {
  return {
    // Segunda, 13/01, 06:00 em Campo Grande.
    now: new Date(at("2025-01-13 06:00")),
    settings: { slotStepMinutes: 30, minNoticeHours: 0, horizonDays: 3 },
    type: { durationMinutes: 40, bufferMinutes: 0 },
    rules: [rule(2, "08:00:00", "12:00:00")],
    blocks: [],
    appointments: [],
    externalBusy: [],
    ...overrides,
  };
}

const dayOf = (result: ReturnType<typeof computeFreeTimes>, date: string) =>
  result.find((d) => d.date === date)?.times ?? [];

describe("booking slots", () => {
  it("starts at each interval start and steps until the visit fits", () => {
    const result = computeFreeTimes(
      input({ rules: [rule(2, "08:00:00", "12:00:00"), rule(2, "13:30:00", "15:00:00")] }),
    );
    // 40 min: 11:00 termina 11:40; 11:30 terminaria 12:10. À tarde, a partir de 13:30.
    expect(dayOf(result, TUE)).toEqual(
      times(TUE, "08:00", "08:30", "09:00", "09:30", "10:00", "10:30", "11:00", "13:30", "14:00"),
    );
    // Com folga: 30 + 15 min numa faixa de 08:00 a 09:00 só cabe às 08:00.
    const comFolga = computeFreeTimes(
      input({
        type: { durationMinutes: 30, bufferMinutes: 15 },
        rules: [rule(2, "08:00:00", "09:00:00")],
      }),
    );
    expect(dayOf(comFolga, TUE)).toEqual(times(TUE, "08:00"));
    // Passo de 20 min a partir das 08:00.
    const passo = computeFreeTimes(
      input({
        settings: { slotStepMinutes: 20, minNoticeHours: 0, horizonDays: 3 },
        type: { durationMinutes: 30, bufferMinutes: 0 },
        rules: [rule(2, "08:10:00", "09:30:00")],
      }),
    );
    expect(dayOf(passo, TUE)).toEqual(times(TUE, "08:10", "08:30", "08:50"));
  });

  it("leaves out times under the minimum notice", () => {
    // Agora: segunda 22:00; 12 h depois: terça 10:00.
    const result = computeFreeTimes(
      input({
        now: new Date(at("2025-01-13 22:00")),
        settings: { slotStepMinutes: 30, minNoticeHours: 12, horizonDays: 3 },
      }),
    );
    expect(dayOf(result, TUE)).toEqual(times(TUE, "10:00", "10:30", "11:00"));
  });

  it("leaves out times overlapping a block an appointment or external busy", () => {
    const base = dayOf(computeFreeTimes(input()), TUE);
    expect(base).toHaveLength(7);

    const bloqueio = computeFreeTimes(
      input({ blocks: [{ startsAt: at(`${TUE} 09:00`), endsAt: at(`${TUE} 09:30`) }] }),
    );
    // 08:30 a 09:10 e 09:00 a 09:40 sobrepõem 09:00 a 09:30.
    expect(dayOf(bloqueio, TUE)).toEqual(times(TUE, "08:00", "09:30", "10:00", "10:30", "11:00"));

    const agendamento = computeFreeTimes(
      input({
        appointments: [
          { startsAt: at(`${TUE} 10:00`), endsAt: at(`${TUE} 10:40`), status: "confirmado" },
        ],
      }),
    );
    expect(dayOf(agendamento, TUE)).toEqual(times(TUE, "08:00", "08:30", "09:00", "11:00"));

    const pendente = computeFreeTimes(
      input({
        appointments: [
          { startsAt: at(`${TUE} 08:00`), endsAt: at(`${TUE} 08:40`), status: "pendente" },
        ],
      }),
    );
    expect(dayOf(pendente, TUE)).not.toContain(at(`${TUE} 08:00`));
    expect(dayOf(pendente, TUE)).not.toContain(at(`${TUE} 08:30`));

    const externo = computeFreeTimes(
      input({ externalBusy: [{ startsAt: at(`${TUE} 11:20`), endsAt: at(`${TUE} 12:00`) }] }),
    );
    // 10:30 termina 11:10, antes das 11:20; 11:00 sobrepõe.
    expect(dayOf(externo, TUE)).toEqual(
      times(TUE, "08:00", "08:30", "09:00", "09:30", "10:00", "10:30"),
    );

    // Cancelado não ocupa.
    const cancelado = computeFreeTimes(
      input({
        appointments: [
          { startsAt: at(`${TUE} 10:00`), endsAt: at(`${TUE} 10:40`), status: "cancelado" },
        ],
      }),
    );
    expect(dayOf(cancelado, TUE)).toEqual(base);
  });

  it("keeps a time that only touches a busy range", () => {
    const result = computeFreeTimes(
      input({
        blocks: [
          // Termina quando 08:30 começa; começa quando 09:30 termina (09:30 + 40 = 10:10).
          { startsAt: at(`${TUE} 08:00`), endsAt: at(`${TUE} 08:30`) },
          { startsAt: at(`${TUE} 10:10`), endsAt: at(`${TUE} 12:00`) },
        ],
      }),
    );
    expect(dayOf(result, TUE)).toEqual(times(TUE, "08:30", "09:00", "09:30"));
  });

  it("ignores a rule outside its valid dates", () => {
    const depois = computeFreeTimes(
      input({ rules: [rule(2, "08:00:00", "12:00:00", { validFrom: "2025-01-15" })] }),
    );
    const antes = computeFreeTimes(
      input({ rules: [rule(2, "08:00:00", "12:00:00", { validTo: "2025-01-13" })] }),
    );
    const noLimite = computeFreeTimes(
      input({
        rules: [rule(2, "08:00:00", "09:00:00", { validFrom: TUE, validTo: TUE })],
      }),
    );
    expect(depois).toEqual([]);
    expect(antes).toEqual([]);
    expect(dayOf(noLimite, TUE)).toEqual(times(TUE, "08:00"));
  });

  it("gives the same utc instants in any process time zone", () => {
    const original = process.env.TZ;
    const run = (zone: string) => {
      process.env.TZ = zone;
      try {
        return computeFreeTimes(input({ rules: [rule(2, "08:00:00", "09:00:00")] }));
      } finally {
        process.env.TZ = original;
      }
    };
    const utc = run("UTC");
    expect(run("Asia/Tokyo")).toEqual(utc);
    expect(run("America/Los_Angeles")).toEqual(utc);
    expect(utc).toEqual([{ date: TUE, times: ["2025-01-14T12:00:00.000Z"] }]);
  });

  it("keeps the campo grande date after 20:00", () => {
    // Segunda 13/01, 21:00 em Campo Grande = terça 14/01, 01:00 UTC.
    const now = new Date("2025-01-14T01:00:00Z");
    const rules = [rule(1, "21:30:00", "22:30:00"), rule(2, "08:00:00", "09:00:00")];
    const umDia = computeFreeTimes(
      input({ now, rules, settings: { slotStepMinutes: 30, minNoticeHours: 0, horizonDays: 1 } }),
    );
    // "Hoje" é segunda: as 21:30 de segunda entram e terça ainda está fora do horizonte.
    expect(umDia).toEqual([{ date: "2025-01-13", times: [at("2025-01-13 21:30")] }]);
    const doisDias = computeFreeTimes(
      input({ now, rules, settings: { slotStepMinutes: 30, minNoticeHours: 0, horizonDays: 2 } }),
    );
    expect(doisDias.map((d) => d.date)).toEqual(["2025-01-13", TUE]);
  });

  it("offers days up to the horizon and none after", () => {
    const todoDia = [0, 1, 2, 3, 4, 5, 6].map((d) => rule(d, "08:00:00", "09:00:00"));
    const result = computeFreeTimes(
      input({
        now: new Date(at("2025-01-01 06:00")),
        rules: todoDia,
        settings: { slotStepMinutes: 30, minNoticeHours: 0, horizonDays: 30 },
      }),
    );
    expect(result).toHaveLength(30);
    expect(result[0].date).toBe("2025-01-01");
    expect(result.at(-1)?.date).toBe("2025-01-30");
    expect(result.some((d) => d.date === "2025-01-31")).toBe(false);
  });

  it("leaves out a day with no free time", () => {
    const result = computeFreeTimes(
      input({
        rules: [rule(2, "08:00:00", "09:00:00"), rule(3, "08:00:00", "09:00:00")],
        appointments: [
          { startsAt: at(`${TUE} 08:00`), endsAt: at(`${TUE} 08:40`), status: "confirmado" },
        ],
      }),
    );
    expect(result.map((d) => d.date)).toEqual(["2025-01-15"]);
  });
});
