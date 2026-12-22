import { describe, expect, it } from "vitest";
import {
  alterarFaixas,
  avisoForaDoHorario,
  foraDasFaixas,
  lerDisponibilidade,
  type Regras,
  resumo,
  validar,
  valoresDasRegras,
} from "./disponibilidade";

const faixa = (dia: number, inicio: string, fim: string) => ({
  dia,
  inicio,
  fim,
});
const regras = (faixas: Regras["faixas"], outras: Partial<Regras> = {}): Regras => ({
  faixas,
  antecedencia: 12,
  prazo: 24,
  passo: 30,
  ...outras,
});
const UTEIS = [1, 2, 3, 4, 5].flatMap((d) => [
  faixa(d, "08:00", "12:00"),
  faixa(d, "13:30", "18:00"),
]);

describe("avisoForaDoHorario", () => {
  it("says how many future appointments were left outside", () => {
    expect(avisoForaDoHorario(1)).toBe(
      "1 agendamento futuro ficou fora do novo horário. Ele continua marcado.",
    );
    expect(avisoForaDoHorario(3)).toBe(
      "3 agendamentos futuros ficaram fora do novo horário. Eles continuam marcados.",
    );
  });
});

describe("resumo", () => {
  it("groups equal days and shows the break the notice and the deadline", () => {
    expect(resumo(regras(UTEIS))).toEqual([
      "Seg a sex · 08:00 às 18:00",
      "Intervalo 12:00 às 13:30",
      "Antecedência mínima 12 h",
      "Reagendar até 24 h antes",
    ]);
  });

  it("keeps different and separate days apart", () => {
    const linhas = resumo(
      regras([
        faixa(1, "08:00", "12:00"),
        faixa(2, "08:00", "12:00"),
        faixa(4, "08:00", "12:00"),
        // Encostadas: um horário corrido, sem intervalo.
        faixa(6, "10:00", "12:00"),
        faixa(6, "08:00", "10:00"),
      ]),
    );
    expect(linhas.slice(0, 3)).toEqual([
      "Seg e ter · 08:00 às 12:00",
      "Qui · 08:00 às 12:00",
      "Sáb · 08:00 às 12:00",
    ]);
    expect(linhas.some((l) => l.startsWith("Intervalo"))).toBe(false);
  });

  it("says that the site offers nothing without ranges", () => {
    expect(resumo(regras([]))[0]).toBe("Sem horários. O site não oferece agendamento.");
  });
});

describe("lerDisponibilidade", () => {
  it("reads back what the form sends day by day", () => {
    const dados = new FormData();
    dados.append("inicio-2", "08:00");
    dados.append("fim-2", "12:00");
    dados.append("inicio-2", "14:00");
    dados.append("fim-2", "");
    dados.append("antecedencia", " 6 ");
    dados.append("prazo", "48");
    dados.append("passo", "45");
    const valores = lerDisponibilidade(dados);
    expect(valores.faixas[2]).toEqual([
      { inicio: "08:00", fim: "12:00" },
      { inicio: "14:00", fim: "" },
    ]);
    expect(valores.faixas[1]).toEqual([]);
    expect(valores).toMatchObject({
      antecedencia: "6",
      prazo: "48",
      passo: "45",
    });
  });
});

describe("alterarFaixas", () => {
  it("adds to and removes from only the chosen day", () => {
    const antes = valoresDasRegras(regras(UTEIS));
    const mais = alterarFaixas(antes, "adicionar-0");
    expect(mais.faixas[0]).toEqual([{ inicio: "", fim: "" }]);
    expect(mais.faixas[1]).toEqual(antes.faixas[1]);
    const menos = alterarFaixas(antes, "remover-2-0");
    expect(menos.faixas[2]).toEqual([{ inicio: "13:30", fim: "18:00" }]);
    expect(menos.faixas[3]).toEqual(antes.faixas[3]);
    expect(alterarFaixas(antes, "salvar")).toEqual(antes);
  });
});

describe("validar", () => {
  const com = (outros: Partial<ReturnType<typeof valoresDasRegras>>) =>
    validar({ ...valoresDasRegras(regras(UTEIS)), ...outros });
  const erros = (r: ReturnType<typeof validar>) => (r.ok ? null : r.erros);

  it("gives back the same rules when nothing is wrong", () => {
    expect(validar(valoresDasRegras(regras(UTEIS)))).toEqual({
      ok: true,
      regras: regras(UTEIS),
    });
  });

  it("refuses an end before or at the start and an empty time", () => {
    const r = erros(
      com({
        faixas: {
          1: [{ inicio: "10:00", fim: "09:00" }],
          2: [
            { inicio: "08:00", fim: "09:00" },
            { inicio: "10:00", fim: "10:00" },
          ],
          3: [{ inicio: "08:00", fim: "" }],
        },
      }),
    );
    expect(r?.faixas).toEqual({
      "1-0": "O fim precisa ser depois do início.",
      "2-1": "O fim precisa ser depois do início.",
      "3-0": "Informe o início e o fim.",
    });
  });

  it("refuses ranges that overlap in any order", () => {
    const r = erros(
      com({
        faixas: {
          2: [
            { inicio: "11:59", fim: "14:00" },
            { inicio: "08:00", fim: "12:00" },
          ],
        },
      }),
    );
    expect(r?.dias).toEqual({ 2: "As faixas de terça se sobrepõem." });
  });

  it("accepts ranges that only touch", () => {
    const r = com({
      faixas: {
        2: [
          { inicio: "08:00", fim: "12:00" },
          { inicio: "12:00", fim: "14:00" },
        ],
      },
    });
    expect(r.ok).toBe(true);
  });

  it("accepts only whole hours from 0 to 168", () => {
    for (const valor of ["", "-1", "169", "1.5", "1,5", "abc", "1e2"]) {
      expect(erros(com({ antecedencia: valor }))?.antecedencia, valor).toBe(
        "Use um número de 0 a 168.",
      );
      expect(erros(com({ prazo: valor }))?.prazo, valor).toBe("Use um número de 0 a 168.");
    }
    expect(com({ antecedencia: "0", prazo: "168" }).ok).toBe(true);
  });

  it("refuses a step outside the list", () => {
    for (const passo of ["10", "0", "", "90"]) expect(com({ passo }).ok, passo).toBe(false);
    for (const passo of ["15", "20", "30", "45", "60"]) expect(com({ passo }).ok, passo).toBe(true);
  });
});

describe("foraDasFaixas", () => {
  // Terça, 5 de janeiro de 2027, em Campo Grande (UTC-4).
  const na = (inicio: string, fim: string) => ({
    inicio: `2027-01-05T${inicio}:00-04:00`,
    fim: `2027-01-05T${fim}:00-04:00`,
  });

  it("finds appointments not fully inside a range", () => {
    const dentro = [na("08:00", "09:00"), na("11:00", "12:00")];
    const fora = [na("07:30", "08:30"), na("11:30", "12:30"), na("12:30", "13:00")];
    const faixas = [
      faixa(2, "08:00", "12:00"),
      faixa(2, "13:30", "18:00"),
      faixa(3, "06:00", "23:00"),
    ];
    expect(foraDasFaixas([...dentro, ...fora], faixas)).toEqual(fora);
  });

  it("treats touching ranges as one and a day without ranges as closed", () => {
    const meio = na("11:30", "12:30");
    expect(foraDasFaixas([meio], [faixa(2, "08:00", "12:00"), faixa(2, "12:00", "18:00")])).toEqual(
      [],
    );
    expect(foraDasFaixas([meio], [faixa(3, "08:00", "18:00")])).toEqual([meio]);
  });

  it("uses the day of campo grande late at night", () => {
    // 21:00 de terça em Campo Grande já é quarta em UTC.
    expect(foraDasFaixas([na("21:00", "22:00")], [faixa(2, "20:00", "22:00")])).toEqual([]);
  });
});
