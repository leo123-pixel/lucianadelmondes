import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  type AgendamentoHorario,
  type DisponibilidadeDeps,
  type FaixaSalva,
  foraDoHorario,
  salvarDisponibilidade,
} from "./disponibilidade";

// Quarta, 13 de janeiro de 2027, 12:00 em Campo Grande (UTC-4).
const agora = new Date("2027-01-13T16:00:00Z");

const MSG = {
  salva: "Disponibilidade salva.",
  fim: "O fim precisa ser depois do início.",
  numero: "Use um número de 0 a 168.",
  erro: "Não foi possível salvar. Tente de novo.",
};

type Campos = Record<string, string>;

/** O formulário como o navegador envia: faixas por dia, os três campos e a ação. */
function form(campos: Campos): FormData {
  const data = new FormData();
  for (const [k, v] of Object.entries(campos)) data.append(k, v);
  return data;
}

const BASE: Campos = {
  "faixa-2-0-inicio": "08:00",
  "faixa-2-0-fim": "12:00",
  "faixa-2-1-inicio": "13:30",
  "faixa-2-1-fim": "18:00",
  "faixa-4-0-inicio": "09:00",
  "faixa-4-0-fim": "12:00",
  antecedencia: "12",
  reagendar: "24",
  intervalo: "30",
};

function depsFalsas(agendamentos: AgendamentoHorario[] = []) {
  const salvas: {
    faixas: FaixaSalva[];
    antecedencia: number;
    reagendar: number;
    intervalo: number;
  }[] = [];
  const deps: DisponibilidadeDeps = {
    async salvar(faixas, antecedencia, reagendar, intervalo) {
      salvas.push({ faixas, antecedencia, reagendar, intervalo });
    },
    async agendamentosFuturos() {
      return agendamentos;
    },
    agora: () => agora,
  };
  return { deps, salvas };
}

beforeEach(() => {
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("salvarDisponibilidade", () => {
  it("adicionar adds a range to the day without saving", async () => {
    const { deps, salvas } = depsFalsas();
    const estado = await salvarDisponibilidade(form({ ...BASE, acao: "adicionar:2" }), deps);
    expect(estado.status).toBe("editando");
    expect(estado.form.dias[2]).toEqual([
      { inicio: "08:00", fim: "12:00" },
      { inicio: "13:30", fim: "18:00" },
      { inicio: "", fim: "" },
    ]);
    // Os outros dias e os campos voltam como estavam.
    expect(estado.form.dias[4]).toEqual([{ inicio: "09:00", fim: "12:00" }]);
    expect(estado.form.dias[1]).toEqual([]);
    expect(estado.form).toMatchObject({ antecedencia: "12", reagendar: "24", intervalo: "30" });
    // Num dia sem faixas.
    const domingo = await salvarDisponibilidade(form({ ...BASE, acao: "adicionar:0" }), deps);
    expect(domingo.form.dias[0]).toEqual([{ inicio: "", fim: "" }]);
    expect(salvas).toEqual([]);
  });

  it("remover takes the range out without saving", async () => {
    const { deps, salvas } = depsFalsas();
    const estado = await salvarDisponibilidade(form({ ...BASE, acao: "remover:2:0" }), deps);
    expect(estado.status).toBe("editando");
    expect(estado.form.dias[2]).toEqual([{ inicio: "13:30", fim: "18:00" }]);
    expect(estado.form.dias[4]).toEqual([{ inicio: "09:00", fim: "12:00" }]);
    expect(salvas).toEqual([]);
  });

  it("saves valid rules and says disponibilidade salva", async () => {
    const { deps, salvas } = depsFalsas();
    const estado = await salvarDisponibilidade(form({ ...BASE, acao: "salvar" }), deps);
    expect(estado).toMatchObject({ status: "saved", message: MSG.salva });
    expect(estado.aviso).toBeUndefined();
    expect(salvas).toEqual([
      {
        faixas: [
          { weekday: 2, start_time: "08:00", end_time: "12:00" },
          { weekday: 2, start_time: "13:30", end_time: "18:00" },
          { weekday: 4, start_time: "09:00", end_time: "12:00" },
        ],
        antecedencia: 12,
        reagendar: 24,
        intervalo: 30,
      },
    ]);
    // Sem `acao`, o envio é salvar; faixa em branco é ignorada; os limites 0 e 168 valem.
    const outra = await salvarDisponibilidade(
      form({
        "faixa-6-0-inicio": "08:00",
        "faixa-6-0-fim": "12:00",
        "faixa-6-1-inicio": "",
        "faixa-6-1-fim": "",
        antecedencia: "0",
        reagendar: "168",
        intervalo: "45",
      }),
      deps,
    );
    expect(outra.status).toBe("saved");
    expect(salvas[1]).toEqual({
      faixas: [{ weekday: 6, start_time: "08:00", end_time: "12:00" }],
      antecedencia: 0,
      reagendar: 168,
      intervalo: 45,
    });
  });

  it("says how many future appointments are outside the new ranges", async () => {
    const { deps } = depsFalsas([
      // Terça, 19 de janeiro, 08:00-08:30: dentro da faixa 08:00-12:00.
      { startsAt: "2027-01-19T12:00:00Z", endsAt: "2027-01-19T12:30:00Z", status: "confirmado" },
      // Terça, 12:30-13:00: no almoço, fora.
      { startsAt: "2027-01-19T16:30:00Z", endsAt: "2027-01-19T17:00:00Z", status: "pendente" },
      // Sexta, sem faixas: fora.
      { startsAt: "2027-01-22T13:00:00Z", endsAt: "2027-01-22T13:30:00Z", status: "pendente" },
    ]);
    const estado = await salvarDisponibilidade(form(BASE), deps);
    expect(estado).toMatchObject({
      status: "saved",
      message: MSG.salva,
      aviso: "2 agendamentos futuros ficaram fora do novo horário. Eles continuam marcados.",
      foraDoHorario: 2,
    });
  });

  it("refuses a range that does not end after it starts", async () => {
    const { deps, salvas } = depsFalsas();
    const estado = await salvarDisponibilidade(
      form({
        ...BASE,
        "faixa-2-1-inicio": "18:00",
        "faixa-2-1-fim": "18:00",
        "faixa-4-0-inicio": "12:00",
        "faixa-4-0-fim": "09:00",
      }),
      deps,
    );
    expect(estado.status).toBe("invalid");
    expect(estado.erros?.faixas).toEqual({ "2-1": MSG.fim, "4-0": MSG.fim });
    expect(estado.erros?.faixas?.["2-0"]).toBeUndefined();
    // O formulário volta com o que foi digitado.
    expect(estado.form.dias[4]).toEqual([{ inicio: "12:00", fim: "09:00" }]);
    expect(salvas).toEqual([]);
  });

  it("refuses overlapping ranges on the same day", async () => {
    const { deps, salvas } = depsFalsas();
    const estado = await salvarDisponibilidade(
      form({
        ...BASE,
        "faixa-2-1-inicio": "11:30",
        "faixa-4-1-inicio": "12:00",
        "faixa-4-1-fim": "13:00",
        "faixa-0-0-inicio": "09:00",
        "faixa-0-0-fim": "12:00",
        "faixa-0-1-inicio": "08:00",
        "faixa-0-1-fim": "10:00",
      }),
      deps,
    );
    expect(estado.status).toBe("invalid");
    // Terça e domingo se sobrepõem; quinta só encosta (12:00) e passa.
    expect(estado.erros?.dias).toEqual({
      2: "As faixas de terça se sobrepõem.",
      0: "As faixas de domingo se sobrepõem.",
    });
    expect(salvas).toEqual([]);
  });

  it("refuses notice and deadline outside 0 to 168", async () => {
    const { deps, salvas } = depsFalsas();
    for (const [antecedencia, reagendar] of [
      ["169", "24"],
      ["-1", "24"],
      ["12", "200"],
      ["1.5", "24"],
      ["", "24"],
      ["12", "abc"],
    ]) {
      const estado = await salvarDisponibilidade(form({ ...BASE, antecedencia, reagendar }), deps);
      expect(estado.status).toBe("invalid");
      const esperado: Record<string, string> = {};
      if (antecedencia !== "12") esperado.antecedencia = MSG.numero;
      if (reagendar !== "24") esperado.reagendar = MSG.numero;
      expect(estado.erros).toMatchObject(esperado);
      if (antecedencia === "12") expect(estado.erros?.antecedencia).toBeUndefined();
      if (reagendar === "24") expect(estado.erros?.reagendar).toBeUndefined();
    }
    expect(salvas).toEqual([]);
  });

  it("refuses another interval", async () => {
    const { deps, salvas } = depsFalsas();
    for (const intervalo of ["25", "10", "90", "", "x"]) {
      const estado = await salvarDisponibilidade(form({ ...BASE, intervalo }), deps);
      expect(estado.status).toBe("invalid");
      expect(estado.erros?.intervalo).toBe("Escolha 15, 20, 30, 45 ou 60 minutos.");
    }
    for (const intervalo of ["15", "20", "30", "45", "60"]) {
      const estado = await salvarDisponibilidade(form({ ...BASE, intervalo }), deps);
      expect(estado.status).toBe("saved");
    }
    expect(salvas.map((s) => s.intervalo)).toEqual([15, 20, 30, 45, 60]);
  });

  it("says nao foi possivel salvar when the database fails", async () => {
    const { deps } = depsFalsas();
    deps.salvar = async () => {
      throw new Error("conexão recusada");
    };
    const estado = await salvarDisponibilidade(form(BASE), deps);
    expect(estado).toMatchObject({ status: "error", message: MSG.erro });
    expect(estado.form.dias[2]).toEqual([
      { inicio: "08:00", fim: "12:00" },
      { inicio: "13:30", fim: "18:00" },
    ]);
  });
});

describe("foraDoHorario", () => {
  // Terça 08:00-12:00 e 13:30-18:00; quinta 09:00-12:00.
  const faixas = [
    { weekday: 2, start_time: "08:00", end_time: "12:00" },
    { weekday: 2, start_time: "13:30", end_time: "18:00" },
    { weekday: 4, start_time: "09:00", end_time: "12:00" },
  ];

  it("counts future appointments outside the new ranges", () => {
    const ags: AgendamentoHorario[] = [
      // Dentro: terça 19/01 11:30-12:00 (termina no fim da faixa).
      { startsAt: "2027-01-19T15:30:00Z", endsAt: "2027-01-19T16:00:00Z", status: "pendente" },
      // Dentro: quinta 21/01 09:00-09:40.
      { startsAt: "2027-01-21T13:00:00Z", endsAt: "2027-01-21T13:40:00Z", status: "confirmado" },
      // Fora: terça 11:45-12:15 passa do fim da faixa.
      { startsAt: "2027-01-19T15:45:00Z", endsAt: "2027-01-19T16:15:00Z", status: "pendente" },
      // Fora: quinta 08:30, antes da faixa.
      { startsAt: "2027-01-21T12:30:00Z", endsAt: "2027-01-21T13:00:00Z", status: "pendente" },
      // Fora: segunda, sem faixas.
      { startsAt: "2027-01-18T13:00:00Z", endsAt: "2027-01-18T13:30:00Z", status: "confirmado" },
      // Fora: quarta 20/01 às 23:30 em Campo Grande, que já é quinta em UTC; quarta não tem
      // faixa, mesmo que quinta tenha.
      { startsAt: "2027-01-21T03:30:00Z", endsAt: "2027-01-21T04:00:00Z", status: "pendente" },
    ];
    expect(foraDoHorario(ags, faixas, agora)).toBe(4);
  });

  it("message uses the singular for one appointment", async () => {
    // Sexta, sem faixas: um agendamento fora.
    const um = await salvarDisponibilidade(
      form(BASE),
      depsFalsas([
        { startsAt: "2027-01-22T13:00:00Z", endsAt: "2027-01-22T13:30:00Z", status: "pendente" },
      ]).deps,
    );
    expect(um).toMatchObject({
      status: "saved",
      aviso: "1 agendamento futuro ficou fora do novo horário. Ele continua marcado.",
      foraDoHorario: 1,
    });
    // Com 2 ou mais, o plural de sempre.
    const dois = await salvarDisponibilidade(
      form(BASE),
      depsFalsas([
        { startsAt: "2027-01-22T13:00:00Z", endsAt: "2027-01-22T13:30:00Z", status: "pendente" },
        { startsAt: "2027-01-22T14:00:00Z", endsAt: "2027-01-22T14:30:00Z", status: "confirmado" },
      ]).deps,
    );
    expect(dois).toMatchObject({
      aviso: "2 agendamentos futuros ficaram fora do novo horário. Eles continuam marcados.",
      foraDoHorario: 2,
    });
  });

  it("leaves out cancelled and past appointments", () => {
    const ags: AgendamentoHorario[] = [
      // Cancelado fora da faixa: não conta.
      { startsAt: "2027-01-18T13:00:00Z", endsAt: "2027-01-18T13:30:00Z", status: "cancelado" },
      // Passado fora da faixa (terça 12/01): não conta.
      { startsAt: "2027-01-12T16:30:00Z", endsAt: "2027-01-12T17:00:00Z", status: "realizado" },
      // Hoje mais cedo (quarta 13/01 08:00): já começou, não conta.
      { startsAt: "2027-01-13T12:00:00Z", endsAt: "2027-01-13T12:30:00Z", status: "confirmado" },
      // Futuro fora da faixa: conta.
      { startsAt: "2027-01-13T18:00:00Z", endsAt: "2027-01-13T18:30:00Z", status: "pendente" },
    ];
    expect(foraDoHorario(ags, faixas, agora)).toBe(1);
    expect(foraDoHorario([], faixas, agora)).toBe(0);
  });
});
