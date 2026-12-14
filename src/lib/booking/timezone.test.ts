import { afterEach, describe, expect, it } from "vitest";
import {
  addDays,
  formatDayChip,
  formatLongDateTime,
  formatTime,
  localDate,
  localToUtc,
  localWeekday,
} from "./timezone";

const originalTz = process.env.TZ;

function inProcessZone<T>(zone: string, run: () => T): T {
  process.env.TZ = zone;
  try {
    return run();
  } finally {
    process.env.TZ = originalTz;
  }
}

describe("booking timezone", () => {
  afterEach(() => {
    process.env.TZ = originalTz;
  });

  it("keeps the campo grande date when utc is already the next day", () => {
    // 21:00 de 14/01 em Campo Grande (UTC-4) é 01:00 de 15/01 em UTC.
    expect(localDate(new Date("2025-01-15T01:00:00Z"))).toBe("2025-01-14");
    expect(localDate(new Date("2025-01-15T03:59:59Z"))).toBe("2025-01-14");
    expect(localDate(new Date("2025-01-15T04:00:00Z"))).toBe("2025-01-15");
  });

  it("turns a campo grande wall time into the utc instant", () => {
    expect(localToUtc("2025-01-14", "10:00").toISOString()).toBe("2025-01-14T14:00:00.000Z");
    expect(localToUtc("2025-01-14", "21:30:00").toISOString()).toBe("2025-01-15T01:30:00.000Z");
    expect(localToUtc("2025-01-14", "00:00").toISOString()).toBe("2025-01-14T04:00:00.000Z");
  });

  it("gives weekday and next dates from the local calendar", () => {
    expect(localWeekday("2025-01-14")).toBe(2); // terça
    expect(localWeekday("2025-01-19")).toBe(0); // domingo
    expect(addDays("2025-01-30", 3)).toBe("2025-02-02");
    expect(addDays("2025-12-31", 1)).toBe("2026-01-01");
    expect(addDays("2025-03-01", -1)).toBe("2025-02-28");
  });

  it("writes times and dates in portuguese in campo grande time", () => {
    expect(formatTime("2025-01-14T14:00:00Z")).toBe("10:00");
    expect(formatTime(new Date("2025-01-14T12:30:00Z"))).toBe("08:30");
    expect(formatLongDateTime("2025-01-14T14:00:00Z")).toBe("terça-feira, 14 de janeiro, às 10:00");
    expect(formatDayChip("2025-01-14")).toEqual({
      weekday: "TER",
      day: "14",
      label: "terça-feira, 14 de janeiro",
    });
  });

  it("gives the same answers in any process time zone", () => {
    const run = () => ({
      date: localDate(new Date("2025-01-15T01:00:00Z")),
      instant: localToUtc("2025-01-14", "10:00").toISOString(),
      weekday: localWeekday("2025-01-14"),
      next: addDays("2025-01-14", 1),
      time: formatTime("2025-01-14T14:00:00Z"),
      long: formatLongDateTime("2025-01-14T14:00:00Z"),
      chip: formatDayChip("2025-01-14"),
    });
    const utc = inProcessZone("UTC", run);
    const tokyo = inProcessZone("Asia/Tokyo", run);
    const saoPaulo = inProcessZone("America/Sao_Paulo", run);
    expect(tokyo).toEqual(utc);
    expect(saoPaulo).toEqual(utc);
    expect(utc.instant).toBe("2025-01-14T14:00:00.000Z");
  });
});
