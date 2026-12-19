import { describe, expect, it } from "vitest";
import { intervaloDoPeriodo, lerFiltros, paginacao } from "./periodo";

// Relógio fixo perto da meia-noite de Campo Grande (UTC-4): 23:30 de terça, 14 de janeiro
// de 2027, em Campo Grande, que já é quarta, 15, 03:30 em UTC.
const agora = new Date("2027-01-15T03:30:00Z");
const hojeMeiaNoite = new Date("2027-01-14T04:00:00Z");

describe("intervaloDoPeriodo", () => {
  it("starts the default period at midnight in Campo Grande", () => {
    const intervalo = intervaloDoPeriodo("futuros", agora);
    expect(intervalo).toEqual({ desde: hojeMeiaNoite, ordem: "asc" });
    // Não usa a data UTC (dia 15), que deixaria de fora o resto do dia 14 em Campo Grande.
    expect(intervalo.desde?.getTime()).not.toBe(new Date("2027-01-15T00:00:00Z").getTime());
    expect(intervalo.ate).toBeUndefined();
  });

  it("gives today 7 days 30 days and past ranges", () => {
    expect(intervaloDoPeriodo("hoje", agora)).toEqual({
      desde: hojeMeiaNoite,
      ate: new Date("2027-01-15T04:00:00Z"),
      ordem: "asc",
    });
    expect(intervaloDoPeriodo("7", agora)).toEqual({
      desde: hojeMeiaNoite,
      ate: new Date("2027-01-21T04:00:00Z"),
      ordem: "asc",
    });
    expect(intervaloDoPeriodo("30", agora)).toEqual({
      desde: hojeMeiaNoite,
      ate: new Date("2027-02-13T04:00:00Z"),
      ordem: "asc",
    });
    expect(intervaloDoPeriodo("passados", agora)).toEqual({ ate: hojeMeiaNoite, ordem: "desc" });
  });

  it("orders past from the most recent", () => {
    const passados = intervaloDoPeriodo("passados", agora);
    expect(passados.ordem).toBe("desc");
    expect(passados.desde).toBeUndefined();
    // Um atendimento de hoje às 00:30 em Campo Grande fica de fora dos passados.
    const hojeCedo = new Date("2027-01-14T04:30:00Z");
    expect(hojeCedo.getTime() < (passados.ate as Date).getTime()).toBe(false);
    // Ontem às 23:00 em Campo Grande fica dentro.
    const ontemTarde = new Date("2027-01-14T03:00:00Z");
    expect(ontemTarde.getTime() < (passados.ate as Date).getTime()).toBe(true);
  });
});

describe("lerFiltros", () => {
  it("reads the period status page and id from the url", () => {
    expect(
      lerFiltros({
        periodo: "7",
        status: "confirmado",
        pagina: "3",
        id: "4a5b6c7d-0000-4000-8000-000000000001",
      }),
    ).toEqual({
      periodo: "7",
      status: "confirmado",
      pagina: 3,
      id: "4a5b6c7d-0000-4000-8000-000000000001",
    });
    for (const periodo of ["futuros", "hoje", "7", "30", "passados"] as const) {
      expect(lerFiltros({ periodo }).periodo).toBe(periodo);
    }
    for (const status of ["pendente", "confirmado", "realizado", "faltou", "cancelado"] as const) {
      expect(lerFiltros({ status }).status).toBe(status);
    }
  });

  it("ignores an unknown period status or page", () => {
    expect(lerFiltros({})).toEqual({ periodo: "futuros", status: null, pagina: 1, id: null });
    expect(lerFiltros({ periodo: "ontem", status: "arquivado", pagina: "0", id: "abc" })).toEqual({
      periodo: "futuros",
      status: null,
      pagina: 1,
      id: null,
    });
    expect(lerFiltros({ pagina: "-2" }).pagina).toBe(1);
    expect(lerFiltros({ pagina: "2.5" }).pagina).toBe(1);
    expect(lerFiltros({ pagina: "x" }).pagina).toBe(1);
    expect(lerFiltros({ periodo: ["hoje", "7"], status: ["faltou"] })).toEqual({
      periodo: "hoje",
      status: "faltou",
      pagina: 1,
      id: null,
    });
  });
});

describe("paginacao", () => {
  it("shows 50 per page with anteriores and proximos", () => {
    expect(paginacao(120, 1)).toEqual({
      offset: 0,
      limit: 50,
      temAnteriores: false,
      temProximos: true,
    });
    expect(paginacao(120, 2)).toEqual({
      offset: 50,
      limit: 50,
      temAnteriores: true,
      temProximos: true,
    });
    expect(paginacao(120, 3)).toEqual({
      offset: 100,
      limit: 50,
      temAnteriores: true,
      temProximos: false,
    });
    // Exatamente 50: uma página só, sem "Próximos".
    expect(paginacao(50, 1)).toEqual({
      offset: 0,
      limit: 50,
      temAnteriores: false,
      temProximos: false,
    });
    expect(paginacao(51, 1).temProximos).toBe(true);
    expect(paginacao(0, 1)).toEqual({
      offset: 0,
      limit: 50,
      temAnteriores: false,
      temProximos: false,
    });
  });
});
