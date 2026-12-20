import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  type AgendamentoNoBloqueio,
  type BloqueioNovo,
  type BloqueiosDeps,
  apagarBloqueio,
  salvarBloqueio,
} from "./bloqueios";

// Quarta, 13 de janeiro de 2027, 12:00 em Campo Grande (UTC-4).
const agora = new Date("2027-01-13T16:00:00Z");
const ID = "7b1c2d3e-4f5a-4b6c-8d7e-9f0a1b2c3d4e";

const MSG = {
  salvo: "Bloqueio salvo.",
  apagado: "Bloqueio apagado.",
  fim: "O fim precisa ser depois do início.",
  inicio: "Informe o horário de início.",
  futuro: "O bloqueio precisa terminar no futuro.",
  motivo: "Use até 200 caracteres.",
  erro: "Não foi possível salvar. Tente de novo.",
};

function form(campos: Record<string, string>): FormData {
  const data = new FormData();
  for (const [k, v] of Object.entries(campos)) data.append(k, v);
  return data;
}

/** Banco falso: `blocks` por id (o id repetido é recusado como no Postgres) e agendamentos. */
function bancoFalso(agendamentos: AgendamentoNoBloqueio[] = []) {
  const blocos = new Map<string, BloqueioNovo>();
  const deps: BloqueiosDeps = {
    async inserir(bloqueio) {
      if (blocos.has(bloqueio.id)) return "duplicado";
      blocos.set(bloqueio.id, bloqueio);
      return "ok";
    },
    async agendamentosNoPeriodo() {
      return agendamentos;
    },
    async apagar(id) {
      blocos.delete(id);
    },
    agora: () => agora,
  };
  return { deps, blocos };
}

beforeEach(() => {
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("salvarBloqueio", () => {
  it("stores whole days from midnight to midnight in Campo Grande", async () => {
    const { deps, blocos } = bancoFalso();
    const estado = await salvarBloqueio(
      form({
        id: ID,
        tipo: "dia-inteiro",
        "data-inicial": "2027-01-14",
        "data-final": "2027-01-14",
        motivo: "Feriado",
      }),
      deps,
    );
    expect(estado).toMatchObject({ status: "saved", message: MSG.salvo });
    expect(estado.aviso).toBeUndefined();
    expect(blocos.get(ID)).toEqual({
      id: ID,
      startsAt: new Date("2027-01-14T04:00:00Z"),
      endsAt: new Date("2027-01-15T04:00:00Z"),
      reason: "Feriado",
    });
  });

  it("a several days block covers every day in Campo Grande", async () => {
    const { deps, blocos } = bancoFalso();
    await salvarBloqueio(
      form({
        id: ID,
        tipo: "dia-inteiro",
        "data-inicial": "2027-01-14",
        "data-final": "2027-01-16",
        motivo: "",
      }),
      deps,
    );
    const bloco = blocos.get(ID);
    expect(bloco).toEqual({
      id: ID,
      startsAt: new Date("2027-01-14T04:00:00Z"),
      endsAt: new Date("2027-01-17T04:00:00Z"),
      reason: null,
    });
    const dentro = (iso: string) => {
      const t = new Date(iso).getTime();
      return t >= bloco!.startsAt.getTime() && t < bloco!.endsAt.getTime();
    };
    // 00:00 do primeiro dia e 23:30 do último em Campo Grande (já dia 17 em UTC) ficam dentro.
    expect(dentro("2027-01-14T04:00:00Z")).toBe(true);
    expect(dentro("2027-01-17T03:30:00Z")).toBe(true);
    // 23:59 da véspera e 00:00 do dia seguinte ficam fora.
    expect(dentro("2027-01-14T03:59:00Z")).toBe(false);
    expect(dentro("2027-01-17T04:00:00Z")).toBe(false);
  });

  it("stores an hours block in Campo Grande", async () => {
    const { deps, blocos } = bancoFalso();
    const estado = await salvarBloqueio(
      form({ id: ID, tipo: "horas", data: "2027-01-14", inicio: "14:00", fim: "15:30" }),
      deps,
    );
    expect(estado).toMatchObject({ status: "saved", message: MSG.salvo });
    expect(blocos.get(ID)).toEqual({
      id: ID,
      startsAt: new Date("2027-01-14T18:00:00Z"),
      endsAt: new Date("2027-01-14T19:30:00Z"),
      reason: null,
    });
  });

  it("saves and lists the appointments in the period", async () => {
    const { deps, blocos } = bancoFalso([
      // Às 14:00 e às 14:30 em Campo Grande: dentro de 14:00-15:00.
      {
        startsAt: "2027-01-14T18:30:00Z",
        endsAt: "2027-01-14T19:00:00Z",
        status: "confirmado",
        name: "Bruno Lima",
      },
      {
        startsAt: "2027-01-14T18:00:00Z",
        endsAt: "2027-01-14T18:30:00Z",
        status: "pendente",
        name: "Ana Souza",
      },
      // Cancelado: fica de fora.
      {
        startsAt: "2027-01-14T18:00:00Z",
        endsAt: "2027-01-14T18:30:00Z",
        status: "cancelado",
        name: "Carla Dias",
      },
      // Termina às 14:00 e começa às 15:00: só encostam, ficam de fora.
      {
        startsAt: "2027-01-14T17:30:00Z",
        endsAt: "2027-01-14T18:00:00Z",
        status: "pendente",
        name: "Davi Reis",
      },
      {
        startsAt: "2027-01-14T19:00:00Z",
        endsAt: "2027-01-14T19:30:00Z",
        status: "pendente",
        name: "Eva Melo",
      },
      // Começa antes e termina dentro: conta.
      {
        startsAt: "2027-01-14T17:45:00Z",
        endsAt: "2027-01-14T18:15:00Z",
        status: "realizado",
        name: "Fábio Nunes",
      },
    ]);
    const estado = await salvarBloqueio(
      form({ id: ID, tipo: "horas", data: "2027-01-14", inicio: "14:00", fim: "15:00" }),
      deps,
    );
    expect(estado).toMatchObject({
      status: "saved",
      message: MSG.salvo,
      aviso: "Este período tem 3 agendamentos. Eles continuam marcados:",
      agendamentos: [
        { dia: "quinta-feira, 14 de janeiro", hora: "13:45", nome: "Fábio Nunes" },
        { dia: "quinta-feira, 14 de janeiro", hora: "14:00", nome: "Ana Souza" },
        { dia: "quinta-feira, 14 de janeiro", hora: "14:30", nome: "Bruno Lima" },
      ],
    });
    // O bloqueio é salvo mesmo assim.
    expect(blocos.size).toBe(1);
  });

  it("message uses the singular for one appointment", async () => {
    const ana = {
      startsAt: "2027-01-14T18:00:00Z",
      endsAt: "2027-01-14T18:30:00Z",
      status: "pendente" as const,
      name: "Ana Souza",
    };
    const envio = { tipo: "horas", data: "2027-01-14", inicio: "14:00", fim: "15:00" };
    const um = await salvarBloqueio(form({ id: ID, ...envio }), bancoFalso([ana]).deps);
    expect(um).toMatchObject({
      status: "saved",
      message: MSG.salvo,
      aviso: "Este período tem 1 agendamento. Ele continua marcado:",
      agendamentos: [{ dia: "quinta-feira, 14 de janeiro", hora: "14:00", nome: "Ana Souza" }],
    });
    // Com 2 ou mais, o plural de sempre.
    const dois = await salvarBloqueio(
      form({ id: ID, ...envio }),
      bancoFalso([
        ana,
        { ...ana, startsAt: "2027-01-14T18:30:00Z", endsAt: "2027-01-14T19:00:00Z", name: "Bruno" },
      ]).deps,
    );
    expect(dois.aviso).toBe("Este período tem 2 agendamentos. Eles continuam marcados:");
  });

  it("with the same form id saves once", async () => {
    const { deps, blocos } = bancoFalso();
    const envio = { id: ID, tipo: "horas", data: "2027-01-14", inicio: "14:00", fim: "15:00" };
    const primeira = await salvarBloqueio(form(envio), deps);
    const segunda = await salvarBloqueio(form(envio), deps);
    expect(primeira).toMatchObject({ status: "saved", message: MSG.salvo });
    expect(segunda).toMatchObject({ status: "saved", message: MSG.salvo });
    expect(blocos.size).toBe(1);
  });

  it("refuses an end that is not after the start", async () => {
    const { deps, blocos } = bancoFalso();
    const envios: Record<string, string>[] = [
      { tipo: "horas", data: "2027-01-14", inicio: "15:00", fim: "15:00" },
      { tipo: "horas", data: "2027-01-14", inicio: "15:00", fim: "14:00" },
      { tipo: "dia-inteiro", "data-inicial": "2027-01-16", "data-final": "2027-01-14" },
    ];
    for (const campos of envios) {
      const estado = await salvarBloqueio(form({ id: ID, ...campos }), deps);
      expect(estado.status).toBe("invalid");
      expect(estado.erros).toEqual({ fim: MSG.fim });
    }
    expect(blocos.size).toBe(0);
  });

  it("an hours block without a valid start says informe o horario de inicio", async () => {
    const { deps, blocos } = bancoFalso();
    for (const inicio of ["", "25:00", "9h", "ab:cd"]) {
      const estado = await salvarBloqueio(
        form({ id: ID, tipo: "horas", data: "2027-01-14", inicio, fim: "10:00" }),
        deps,
      );
      expect(estado.status).toBe("invalid");
      // O erro fica no "Início", não no "Fim".
      expect(estado.erros).toEqual({ inicio: MSG.inicio });
    }
    expect(blocos.size).toBe(0);
  });

  it("refuses a block that already ended", async () => {
    const { deps, blocos } = bancoFalso();
    // Hoje, 08:00-11:00, terminou antes do meio-dia de agora.
    const horas = await salvarBloqueio(
      form({ id: ID, tipo: "horas", data: "2027-01-13", inicio: "08:00", fim: "11:00" }),
      deps,
    );
    expect(horas.status).toBe("invalid");
    expect(horas.erros).toEqual({ fim: MSG.futuro });
    const ontem = await salvarBloqueio(
      form({
        id: ID,
        tipo: "dia-inteiro",
        "data-inicial": "2027-01-12",
        "data-final": "2027-01-12",
      }),
      deps,
    );
    expect(ontem.erros).toEqual({ fim: MSG.futuro });
    expect(blocos.size).toBe(0);
    // Hoje inteiro ainda não terminou: passa.
    const hoje = await salvarBloqueio(
      form({
        id: ID,
        tipo: "dia-inteiro",
        "data-inicial": "2027-01-13",
        "data-final": "2027-01-13",
      }),
      deps,
    );
    expect(hoje.status).toBe("saved");
  });

  it("refuses a reason over 200 characters", async () => {
    const { deps, blocos } = bancoFalso();
    const base = { id: ID, tipo: "horas", data: "2027-01-14", inicio: "14:00", fim: "15:00" };
    const longo = await salvarBloqueio(form({ ...base, motivo: "á".repeat(201) }), deps);
    expect(longo.status).toBe("invalid");
    expect(longo.erros).toEqual({ motivo: MSG.motivo });
    expect(longo.form?.motivo).toBe("á".repeat(201));
    expect(blocos.size).toBe(0);
    const limite = await salvarBloqueio(form({ ...base, motivo: "á".repeat(200) }), deps);
    expect(limite.status).toBe("saved");
    expect(blocos.get(ID)?.reason).toBe("á".repeat(200));
  });

  it("says nao foi possivel salvar when the database fails", async () => {
    const { deps } = bancoFalso();
    deps.inserir = async () => {
      throw new Error("conexão recusada");
    };
    const estado = await salvarBloqueio(
      form({ id: ID, tipo: "horas", data: "2027-01-14", inicio: "14:00", fim: "15:00" }),
      deps,
    );
    expect(estado).toMatchObject({ status: "error", message: MSG.erro });
    expect(estado.form).toMatchObject({ data: "2027-01-14", inicio: "14:00", fim: "15:00" });
  });
});

describe("apagarBloqueio", () => {
  it("deletes and says bloqueio apagado", async () => {
    const { deps, blocos } = bancoFalso();
    await salvarBloqueio(
      form({ id: ID, tipo: "horas", data: "2027-01-14", inicio: "14:00", fim: "15:00" }),
      deps,
    );
    expect(blocos.size).toBe(1);
    await expect(apagarBloqueio(ID, deps)).resolves.toEqual({
      status: "deleted",
      message: MSG.apagado,
    });
    expect(blocos.size).toBe(0);
  });

  it("says nao foi possivel salvar when deleting fails", async () => {
    const { deps } = bancoFalso();
    deps.apagar = async () => {
      throw new Error("conexão recusada");
    };
    await expect(apagarBloqueio(ID, deps)).resolves.toEqual({ status: "error", message: MSG.erro });
  });
});
