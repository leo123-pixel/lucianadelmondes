// @vitest-environment node
import { describe, expect, it } from "vitest";
import { localToUtc } from "@/lib/booking/timezone";
import { buildIcs } from "./ics";

const ID = "6f1c2a9e-0000-4000-8000-000000000001";
const ADDRESS = "Rua da Paz, 468 - Jardim dos Estados, Campo Grande - MS, 79020-250";

const BASE = {
  id: ID,
  startsAt: localToUtc("2026-12-15", "10:00").toISOString(),
  endsAt: localToUtc("2026-12-15", "11:00").toISOString(),
  typeName: "Avaliação auditiva",
  location: ADDRESS,
  sequence: 0,
  now: new Date("2026-12-14T18:30:05.123Z"),
};

/** Linhas sem a dobra (RFC 5545, 3.1). */
function unfold(ics: string): string[] {
  return ics.replace(/\r\n /g, "").split("\r\n");
}

function prop(ics: string, name: string): string[] {
  return unfold(ics)
    .filter((line) => line.startsWith(`${name}:`))
    .map((line) => line.slice(name.length + 1));
}

describe("email ics", () => {
  it("writes start and end in UTC", () => {
    const ics = buildIcs(BASE);

    expect(prop(ics, "DTSTART")).toEqual(["20261215T140000Z"]);
    expect(prop(ics, "DTEND")).toEqual(["20261215T150000Z"]);
    expect(prop(ics, "DTSTAMP")).toEqual(["20261214T183005Z"]);
    expect(unfold(ics).filter((line) => line === "BEGIN:VEVENT")).toHaveLength(1);
    expect(unfold(ics)[0]).toBe("BEGIN:VCALENDAR");
    expect(unfold(ics)).toContain("VERSION:2.0");
  });

  it("has the uid summary and location for both modalities", () => {
    const presencial = buildIcs(BASE);
    const tele = buildIcs({ ...BASE, location: "Teleconsulta" });

    for (const ics of [presencial, tele]) {
      expect(prop(ics, "UID")).toEqual([`${ID}@plenitudecentroauditivo.com.br`]);
      expect(prop(ics, "SUMMARY")).toEqual(["Avaliação auditiva · Plenitude Centro Auditivo"]);
    }
    expect(prop(presencial, "LOCATION")).toEqual([
      "Rua da Paz\\, 468 - Jardim dos Estados\\, Campo Grande - MS\\, 79020-250",
    ]);
    expect(prop(tele, "LOCATION")).toEqual(["Teleconsulta"]);
  });

  it("keeps the uid with the given sequence", () => {
    const first = buildIcs(BASE);
    const moved = buildIcs({
      ...BASE,
      startsAt: localToUtc("2026-12-16", "14:00").toISOString(),
      endsAt: localToUtc("2026-12-16", "15:00").toISOString(),
      sequence: 1,
    });

    expect(prop(moved, "UID")).toEqual(prop(first, "UID"));
    expect(prop(first, "SEQUENCE")).toEqual(["0"]);
    expect(prop(moved, "SEQUENCE")).toEqual(["1"]);
    expect(prop(moved, "DTSTART")).toEqual(["20261216T180000Z"]);
  });

  it("uses CRLF folds at 75 octets and escapes text", () => {
    const location =
      "Clínica; sala 2, térreo \\ entrada pela Rua da Paz, 468 - Jardim dos Estados, Campo Grande - MS, ção ção ção";
    const ics = buildIcs({ ...BASE, typeName: "Avaliação; retorno, ajuste", location });

    expect(ics.endsWith("\r\n")).toBe(true);
    expect(ics.replace(/\r\n/g, "")).not.toMatch(/[\r\n]/);
    const physical = ics.slice(0, -2).split("\r\n");
    const encoder = new TextEncoder();
    for (const line of physical) expect(encoder.encode(line).length).toBeLessThanOrEqual(75);
    // A linha longa foi dobrada, e a dobra não partiu nenhum caractere.
    expect(physical.some((line) => line.startsWith(" "))).toBe(true);
    expect(physical.join("")).not.toContain("�");

    expect(prop(ics, "LOCATION")).toEqual([
      "Clínica\\; sala 2\\, térreo \\\\ entrada pela Rua da Paz\\, 468 - Jardim dos Estados\\, Campo Grande - MS\\, ção ção ção",
    ]);
    expect(prop(ics, "SUMMARY")).toEqual([
      "Avaliação\\; retorno\\, ajuste · Plenitude Centro Auditivo",
    ]);
  });
});
