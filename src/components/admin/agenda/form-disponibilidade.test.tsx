import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  type DisponibilidadeDeps,
  type EstadoDisponibilidade,
  type FaixaSalva,
  salvarDisponibilidade,
} from "@/lib/admin/agenda/disponibilidade";
import { formularioDasRegras } from "@/lib/admin/agenda/regras";
import { FormDisponibilidade } from "./form-disponibilidade";

const faixa = (weekday: number, start_time: string, end_time: string) => ({
  weekday,
  start_time,
  end_time,
});

/** Segunda a sexta como no seed, e sábado só de manhã. */
const REGRAS = {
  faixas: [
    ...[1, 2, 3, 4, 5].flatMap((d) => [faixa(d, "08:00", "12:00"), faixa(d, "13:30", "18:00")]),
    faixa(6, "08:00", "11:00"),
  ],
  antecedencia: 12,
  reagendar: 24,
  intervalo: 30,
};

const INICIAL: EstadoDisponibilidade = { status: "idle", form: formularioDasRegras(REGRAS) };

/** A ação de verdade sobre um banco falso; `salvas` guarda o que foi gravado. */
function acaoFalsa(falhar = false) {
  const salvas: FaixaSalva[][] = [];
  const deps: DisponibilidadeDeps = {
    async salvar(faixas) {
      if (falhar) throw new Error("banco fora");
      salvas.push(faixas);
    },
    agendamentosFuturos: async () => [],
    agora: () => new Date("2027-01-13T16:00:00Z"),
  };
  const acao = (_: EstadoDisponibilidade, data: FormData) => salvarDisponibilidade(data, deps);
  return { acao, salvas };
}

/** Sob a suíte inteira, a ação e a nova renderização podem passar de 1 s. */
const ESPERA = { timeout: 5000 };

const dia = (nome: string) => screen.getByRole("group", { name: nome });
const faixasDe = (nome: string) =>
  [...dia(nome).querySelectorAll<HTMLElement>("[data-faixa]")].map((f) => {
    const [inicio, fim] = [...f.querySelectorAll("input")].map((i) => i.value);
    return `${inicio}-${fim}`;
  });

beforeEach(() => {
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => {
  vi.restoreAllMocks();
});

describe("FormDisponibilidade", () => {
  it("shows monday to sunday with the saved ranges and fields", () => {
    render(<FormDisponibilidade inicial={INICIAL} acao={acaoFalsa().acao} />);
    const dias = screen.getAllByRole("group").map((g) => g.querySelector("legend")?.textContent);
    expect(dias).toEqual(["Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado", "Domingo"]);
    expect(faixasDe("Segunda")).toEqual(["08:00-12:00", "13:30-18:00"]);
    expect(faixasDe("Sexta")).toEqual(["08:00-12:00", "13:30-18:00"]);
    expect(faixasDe("Sábado")).toEqual(["08:00-11:00"]);
    // Domingo sem faixa: fechado.
    expect(faixasDe("Domingo")).toEqual([]);
    expect(within(dia("Domingo")).getByText("Fechado")).toBeInTheDocument();
    for (const nome of ["Segunda", "Domingo"]) {
      expect(
        within(dia(nome)).getByRole("button", { name: /Adicionar faixa/ }),
      ).toBeInTheDocument();
    }
    expect(within(dia("Segunda")).getAllByRole("button", { name: /Remover/ })).toHaveLength(2);

    expect(screen.getByLabelText("Antecedência mínima (horas)")).toHaveValue(12);
    expect(screen.getByLabelText("Reagendar até (horas antes)")).toHaveValue(24);
    expect(screen.getByLabelText("Intervalo entre horários")).toHaveValue("30");
    expect(screen.getByRole("button", { name: "Salvar disponibilidade" })).toBeInTheDocument();
  });

  it("offers only 15 20 30 45 and 60 minutes", () => {
    render(<FormDisponibilidade inicial={INICIAL} acao={acaoFalsa().acao} />);
    const opcoes = [
      ...screen.getByLabelText("Intervalo entre horários").querySelectorAll("option"),
    ].map((o) => [o.value, o.textContent]);
    expect(opcoes).toEqual([
      ["15", "15 minutos"],
      ["20", "20 minutos"],
      ["30", "30 minutos"],
      ["45", "45 minutos"],
      ["60", "60 minutos"],
    ]);
  });

  it("adicionar faixa and remover change the form without saving", async () => {
    const user = userEvent.setup();
    const { acao, salvas } = acaoFalsa();
    render(<FormDisponibilidade inicial={INICIAL} acao={acao} />);

    await user.click(within(dia("Domingo")).getByRole("button", { name: /Adicionar faixa/ }));
    expect(await within(dia("Domingo")).findAllByLabelText("Início", {}, ESPERA)).toHaveLength(1);
    expect(faixasDe("Domingo")).toEqual(["-"]);

    await user.click(within(dia("Segunda")).getAllByRole("button", { name: /Remover/ })[0]!);
    await vi.waitFor(() => expect(faixasDe("Segunda")).toEqual(["13:30-18:00"]), ESPERA);
    // O resto do formulário fica como estava, e nada foi gravado.
    expect(faixasDe("Terça")).toEqual(["08:00-12:00", "13:30-18:00"]);
    expect(salvas).toEqual([]);
  }, 20_000);

  it("shows each error next to its range day or field", async () => {
    const user = userEvent.setup();
    const { acao, salvas } = acaoFalsa();
    render(<FormDisponibilidade inicial={INICIAL} acao={acao} />);

    // Terça: fim antes do início. Quarta: faixas sobrepostas. Antecedência: 200.
    const terca = within(dia("Terça")).getAllByLabelText("Fim")[0]!;
    await user.clear(terca);
    await user.type(terca, "07:00");
    const quarta = within(dia("Quarta")).getAllByLabelText("Início")[1]!;
    await user.clear(quarta);
    await user.type(quarta, "11:00");
    const antecedencia = screen.getByLabelText("Antecedência mínima (horas)");
    await user.clear(antecedencia);
    await user.type(antecedencia, "200");
    await user.click(screen.getByRole("button", { name: "Salvar disponibilidade" }));

    // Junto da faixa, ligado aos campos dela.
    const faixaTerca = (await within(dia("Terça")).findAllByRole("alert", {}, ESPERA))[0]!;
    expect(faixaTerca).toHaveTextContent("O fim precisa ser depois do início.");
    expect(faixaTerca.closest("[data-faixa]")).not.toBeNull();
    const fimTerca = within(dia("Terça")).getAllByLabelText("Fim")[0]!;
    expect(fimTerca).toHaveAttribute("aria-invalid", "true");
    expect(fimTerca).toHaveAccessibleDescription(/O fim precisa ser depois do início\./);
    // Junto do dia.
    expect(dia("Quarta")).toHaveAccessibleDescription(/As faixas de quarta se sobrepõem\./);
    expect(within(dia("Quarta")).getByRole("alert")).toHaveTextContent(
      "As faixas de quarta se sobrepõem.",
    );
    // Junto do campo.
    expect(screen.getByLabelText("Antecedência mínima (horas)")).toHaveAccessibleDescription(
      /Use um número de 0 a 168\./,
    );
    expect(screen.getByLabelText("Reagendar até (horas antes)")).not.toHaveAttribute(
      "aria-invalid",
    );
    // O que foi digitado volta no formulário, e nada foi gravado.
    expect(screen.getByLabelText("Antecedência mínima (horas)")).toHaveValue(200);
    expect(salvas).toEqual([]);
  }, 20_000);

  it("says disponibilidade salva or nao foi possivel salvar", async () => {
    const user = userEvent.setup();
    const certo = acaoFalsa();
    const { unmount } = render(<FormDisponibilidade inicial={INICIAL} acao={certo.acao} />);
    await user.click(screen.getByRole("button", { name: "Salvar disponibilidade" }));
    expect(await screen.findByRole("status", {}, ESPERA)).toHaveTextContent(
      "Disponibilidade salva.",
    );
    expect(certo.salvas).toHaveLength(1);
    unmount();

    render(<FormDisponibilidade inicial={INICIAL} acao={acaoFalsa(true).acao} />);
    await user.click(screen.getByRole("button", { name: "Salvar disponibilidade" }));
    expect(await screen.findByRole("alert", {}, ESPERA)).toHaveTextContent(
      "Não foi possível salvar. Tente de novo.",
    );
  }, 20_000);

  it("says how many future appointments are outside and links to the list", () => {
    render(
      <FormDisponibilidade
        inicial={{
          ...INICIAL,
          status: "saved",
          message: "Disponibilidade salva.",
          foraDoHorario: 2,
          aviso: "2 agendamentos futuros ficaram fora do novo horário. Eles continuam marcados.",
        }}
        acao={acaoFalsa().acao}
      />,
    );
    const aviso = screen.getByRole("status");
    expect(aviso).toHaveTextContent(
      "2 agendamentos futuros ficaram fora do novo horário. Eles continuam marcados.",
    );
    expect(within(aviso).getByRole("link", { name: "Ver na lista" })).toHaveAttribute(
      "href",
      "/admin/agenda",
    );
  });
});
