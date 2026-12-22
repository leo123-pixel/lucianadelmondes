import { describe, expect, it } from "vitest";
import { enderecoDaAgenda, formatarQuando, intervalo, lerFiltros } from "./periodo";

describe("intervalo", () => {
  it("gives each period in campo grande time and reverses the past", () => {
    // 23:30 do dia 22 em Campo Grande (UTC-4) já é dia 23 em UTC.
    const agora = new Date("2026-12-23T03:30:00Z");
    const dia = (d: string) => new Date(`${d}T04:00:00Z`);
    expect(intervalo("hoje", agora)).toEqual({
      de: dia("2026-12-22"),
      ate: dia("2026-12-23"),
      ordem: "crescente",
    });
    expect(intervalo("7-dias", agora)).toEqual({
      de: dia("2026-12-22"),
      ate: dia("2026-12-29"),
      ordem: "crescente",
    });
    expect(intervalo("30-dias", agora)).toEqual({
      de: dia("2026-12-22"),
      ate: dia("2027-01-21"),
      ordem: "crescente",
    });
    expect(intervalo("passados", agora)).toEqual({
      de: null,
      ate: dia("2026-12-22"),
      ordem: "decrescente",
    });
    expect(intervalo("a-partir-de-hoje", agora)).toEqual({
      de: dia("2026-12-22"),
      ate: null,
      ordem: "crescente",
    });
  });
});

describe("lerFiltros", () => {
  it("reads the address and falls back to the default on unknown values", () => {
    expect(lerFiltros({ periodo: "7-dias", status: "faltou", pagina: "3" })).toEqual({
      periodo: "7-dias",
      status: "faltou",
      pagina: 3,
      fora: false,
    });
    const padrao = {
      periodo: "a-partir-de-hoje",
      status: null,
      pagina: 1,
      fora: false,
    };
    expect(lerFiltros({})).toEqual(padrao);
    expect(lerFiltros({ periodo: "ano", status: "x", pagina: "-1" })).toEqual(padrao);
  });

  it("goes back to the same filters through the address", () => {
    const filtros = lerFiltros({
      periodo: "passados",
      status: "faltou",
      pagina: "2",
      fora: "1",
    });
    const url = new URL(enderecoDaAgenda(filtros, { ag: "abc" }), "http://x");
    expect(lerFiltros(Object.fromEntries(url.searchParams))).toEqual(filtros);
    expect(url.searchParams.get("ag")).toBe("abc");
    expect(enderecoDaAgenda(lerFiltros({}))).toBe("/admin/agenda");
  });
});

describe("formatarQuando", () => {
  it("writes the day and the time of campo grande as the capture does", () => {
    expect(formatarQuando("2025-10-14T14:00:00Z")).toBe("Ter 14/10 · 10:00");
    expect(formatarQuando("2026-12-23T03:30:00Z")).toBe("Ter 22/12 · 23:30");
  });
});
