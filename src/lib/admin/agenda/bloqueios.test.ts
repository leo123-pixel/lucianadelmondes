import { describe, expect, it, vi } from "vitest";
import {
  apagarBloqueio,
  type Bloqueio,
  descreverPeriodo,
  lerBloqueio,
  naoTerminados,
  salvarBloqueio,
  validarBloqueio,
  type ValoresBloqueio,
} from "./bloqueios";

const AGORA = new Date("2026-12-22T15:00:00Z"); // 11:00 em Campo Grande
const valores = (outros: Partial<ValoresBloqueio>): ValoresBloqueio => ({
  id: "b1",
  tipo: "dias",
  dataInicial: "",
  dataFinal: "",
  data: "",
  inicio: "",
  fim: "",
  motivo: "",
  ...outros,
});
const resultado = (outros: Partial<ValoresBloqueio>) => validarBloqueio(valores(outros), AGORA);
const erros = (outros: Partial<ValoresBloqueio>) => {
  const r = resultado(outros);
  return r.ok ? null : r.erros;
};

describe("validarBloqueio", () => {
  it("covers whole days in campo grande time", () => {
    expect(
      resultado({
        dataInicial: "2026-12-24",
        dataFinal: "2026-12-26",
        motivo: "Recesso",
      }),
    ).toEqual({
      ok: true,
      bloqueio: {
        id: "b1",
        inicio: "2026-12-24T04:00:00.000Z",
        fim: "2026-12-27T04:00:00.000Z",
        motivo: "Recesso",
      },
    });
    // Sem data final, um dia só.
    expect(resultado({ dataInicial: "2026-12-31" })).toMatchObject({
      bloqueio: {
        inicio: "2026-12-31T04:00:00.000Z",
        fim: "2027-01-01T04:00:00.000Z",
      },
    });
  });

  it("covers some hours of one day in campo grande time", () => {
    expect(
      resultado({
        tipo: "horas",
        data: "2026-12-23",
        inicio: "14:00",
        fim: "15:30",
      }),
    ).toEqual({
      ok: true,
      bloqueio: {
        id: "b1",
        inicio: "2026-12-23T18:00:00.000Z",
        fim: "2026-12-23T19:30:00.000Z",
        motivo: null,
      },
    });
  });

  it("keeps both days of a period over midnight", () => {
    const r = resultado({ dataInicial: "2026-12-23", dataFinal: "2026-12-24" });
    if (!r.ok) throw new Error("recusado");
    const dentro = (instante: string) =>
      r.bloqueio.inicio <= new Date(instante).toISOString() &&
      new Date(instante).toISOString() < r.bloqueio.fim;
    expect(dentro("2026-12-23T23:59:00-04:00")).toBe(true);
    expect(dentro("2026-12-24T00:00:00-04:00")).toBe(true);
    expect(dentro("2026-12-24T23:59:00-04:00")).toBe(true);
    expect(dentro("2026-12-22T23:59:00-04:00")).toBe(false);
    expect(dentro("2026-12-25T00:00:00-04:00")).toBe(false);
  });

  it("refuses an end before or at the start", () => {
    const mensagem = "O fim precisa ser depois do início.";
    expect(erros({ dataInicial: "2026-12-26", dataFinal: "2026-12-24" })?.fim).toBe(mensagem);
    const horas = {
      tipo: "horas",
      data: "2026-12-23",
      inicio: "14:00",
    } as const;
    expect(erros({ ...horas, fim: "14:00" })?.fim).toBe(mensagem);
    expect(erros({ ...horas, fim: "13:00" })?.fim).toBe(mensagem);
  });

  it("refuses a block that already ended but takes one under way", () => {
    const mensagem = "O bloqueio precisa terminar no futuro.";
    expect(erros({ dataInicial: "2026-12-21" })?.fim).toBe(mensagem);
    const horas = {
      tipo: "horas",
      data: "2026-12-22",
      inicio: "09:00",
    } as const;
    expect(erros({ ...horas, fim: "11:00" })?.fim).toBe(mensagem);
    expect(resultado({ ...horas, fim: "11:01" }).ok).toBe(true);
    expect(resultado({ dataInicial: "2026-12-22" }).ok).toBe(true);
  });

  it("refuses a missing or impossible date", () => {
    expect(erros({})?.dataInicial).toBe("Informe a data.");
    expect(erros({ dataInicial: "2027-02-31" })?.dataInicial).toBe("Informe a data.");
    expect(erros({ tipo: "horas" })?.data).toBe("Informe a data.");
    expect(erros({ tipo: "horas", data: "2026-12-23" })?.fim).toBe("Informe o início e o fim.");
  });

  it("refuses a reason of 201 characters and takes one of 200", () => {
    const dia = { dataInicial: "2026-12-24" };
    expect(erros({ ...dia, motivo: "á".repeat(201) })?.motivo).toBe("Use até 200 caracteres.");
    expect(resultado({ ...dia, motivo: "á".repeat(200) }).ok).toBe(true);
  });
});

describe("lerBloqueio", () => {
  it("reads the form and trims the reason", () => {
    const dados = new FormData();
    dados.set("id", "b9");
    dados.set("tipo", "horas");
    dados.set("data", "2026-12-23");
    dados.set("inicio", "08:00");
    dados.set("fim", "09:00");
    dados.set("motivo", "  Curso ");
    expect(lerBloqueio(dados)).toEqual(
      valores({
        id: "b9",
        tipo: "horas",
        data: "2026-12-23",
        inicio: "08:00",
        fim: "09:00",
        motivo: "Curso",
      }),
    );
  });
});

describe("descreverPeriodo", () => {
  it("writes whole days and hours in campo grande time", () => {
    const d = (de: string, ate: string) => descreverPeriodo(`${de}:00-04:00`, `${ate}:00-04:00`);
    expect(d("2026-12-24T00:00", "2026-12-25T00:00")).toBe("24/12/2026, dia inteiro");
    expect(d("2026-12-24T00:00", "2026-12-27T00:00")).toBe("24/12/2026 a 26/12/2026");
    expect(d("2026-12-24T14:00", "2026-12-24T15:00")).toBe("24/12/2026, 14:00 às 15:00");
    expect(d("2026-12-24T16:00", "2026-12-25T10:00")).toBe("24/12/2026, 16:00 a 25/12/2026, 10:00");
  });
});

describe("listarBloqueios", () => {
  it("leaves out the finished ones and orders by start", () => {
    const b = (id: string, inicio: string, fim: string): Bloqueio => ({
      id,
      inicio,
      fim,
      motivo: null,
    });
    const lista = [
      b("depois", "2026-12-30T12:00:00Z", "2026-12-30T13:00:00Z"),
      b("terminou agora", "2026-12-22T12:00:00Z", AGORA.toISOString()),
      // Formato do banco, com deslocamento: a comparação é de instantes, não de texto.
      b("em curso", "2026-12-20T00:00:00-04:00", "2026-12-23T00:00:00-04:00"),
      b("ano passado", "2025-12-30T12:00:00Z", "2025-12-30T13:00:00Z"),
      b("amanhã", "2026-12-23T12:00:00Z", "2026-12-23T13:00:00Z"),
    ];
    expect(naoTerminados(lista, AGORA).map((x) => x.id)).toEqual(["em curso", "amanhã", "depois"]);
  });
});

describe("salvarBloqueio", () => {
  /** A tabela em memória, com o id único como no banco. */
  function banco(fora = false) {
    const linhas: Bloqueio[] = [];
    const deps = {
      async inserir(b: Bloqueio) {
        if (fora) throw new Error("banco fora");
        if (linhas.some((l) => l.id === b.id)) return false;
        linhas.push(b);
        return true;
      },
      ler: async (id: string) => linhas.find((l) => l.id === id) ?? null,
      novoId: () => "novo",
      agora: () => AGORA,
    };
    return { linhas, enviar: (v: ValoresBloqueio) => salvarBloqueio(v, 0, deps) };
  }
  const natal = valores({ dataInicial: "2026-12-24", dataFinal: "2026-12-25", motivo: "Natal" });

  it("saves whole days and says bloqueio salvo", async () => {
    const { linhas, enviar } = banco();
    expect(await enviar(natal)).toEqual({ salvo: "b1" });
    expect(linhas).toEqual([
      {
        id: "b1",
        inicio: "2026-12-24T04:00:00.000Z",
        fim: "2026-12-26T04:00:00.000Z",
        motivo: "Natal",
      },
    ]);
  });

  it("saves once when sent twice", async () => {
    const { linhas, enviar } = banco();
    expect(await Promise.all([enviar(natal), enviar(natal)])).toEqual([
      { salvo: "b1" },
      { salvo: "b1" },
    ]);
    expect(linhas).toHaveLength(1);
  });

  it("does not lose a different block sent from a page reopened with back", async () => {
    const { linhas, enviar } = banco();
    await enviar(natal);
    expect(await enviar({ ...natal, dataFinal: "2026-12-31" })).toEqual({ salvo: "novo" });
    expect(linhas.map((l) => l.id)).toEqual(["b1", "novo"]);
  });

  it("with the database down says it could not save", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const { linhas, enviar } = banco(true);
    expect(await enviar(natal)).toMatchObject({
      falha: "Não foi possível salvar. Tente de novo.",
      valores: natal,
    });
    expect(linhas).toEqual([]);
  });
});

describe("apagarBloqueio", () => {
  it("deletes and says bloqueio apagado", async () => {
    const linhas = new Set(["b1", "b2"]);
    const apagar = async (id: string) => void linhas.delete(id);
    expect(await apagarBloqueio("b1", { apagar })).toBe("apagado");
    expect([...linhas]).toEqual(["b2"]);
    // De novo (duplo clique): continua apagado, sem erro.
    expect(await apagarBloqueio("b1", { apagar })).toBe("apagado");
  });

  it("with the database down says it could not save", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const apagar = async () => {
      throw new Error("banco fora");
    };
    expect(await apagarBloqueio("b1", { apagar })).toBe("falha");
  });
});
