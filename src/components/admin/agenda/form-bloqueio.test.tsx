import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  type AgendamentoNoBloqueio,
  type BloqueioNovo,
  type BloqueiosDeps,
  type EstadoBloqueio,
  salvarBloqueio,
} from "@/lib/admin/agenda/bloqueios";
import { FormBloqueio } from "./form-bloqueio";

// Quarta, 13 de janeiro de 2027, 12:00 em Campo Grande (UTC-4).
const AGORA = new Date("2027-01-13T16:00:00Z");
const ID = "7b1c2d3e-4f5a-4b6c-8d7e-9f0a1b2c3d4e";

/** A ação de verdade sobre um banco falso; `salvos` guarda o que foi gravado. */
function acaoFalsa(agendamentos: AgendamentoNoBloqueio[] = []) {
  const salvos: BloqueioNovo[] = [];
  const deps: BloqueiosDeps = {
    async inserir(bloqueio) {
      salvos.push(bloqueio);
      return "ok";
    },
    agendamentosNoPeriodo: async () => agendamentos,
    apagar: async () => {},
    agora: () => AGORA,
  };
  const acao = (_: EstadoBloqueio, data: FormData) => salvarBloqueio(data, deps);
  return { acao, salvos };
}

const ESPERA = { timeout: 5000 };

beforeEach(() => {
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => {
  vi.restoreAllMocks();
});

const grupo = (nome: string) =>
  screen
    .getByRole("form", { name: "Novo bloqueio" })
    .querySelector<HTMLElement>(`[data-grupo="${nome}"]`)!;

describe("FormBloqueio", () => {
  it("shows each error next to its field", async () => {
    const user = userEvent.setup();
    const { acao, salvos } = acaoFalsa();
    render(<FormBloqueio id={ID} acao={acao} />);

    // Algumas horas: o fim antes do início e um motivo de 201 caracteres.
    await user.click(screen.getByLabelText("Algumas horas"));
    const horas = within(grupo("horas"));
    await user.type(horas.getByLabelText("Data"), "2027-01-14");
    await user.type(horas.getByLabelText("Início"), "15:00");
    await user.type(horas.getByLabelText("Fim"), "14:00");
    await user.click(screen.getByLabelText("Motivo (opcional)"));
    await user.paste("x".repeat(201));
    await user.click(screen.getByRole("button", { name: "Salvar bloqueio" }));

    const fim = await within(grupo("horas")).findByLabelText("Fim", {}, ESPERA);
    await vi.waitFor(() => expect(fim).toHaveAttribute("aria-invalid", "true"), ESPERA);
    expect(fim).toHaveAccessibleDescription("Atenção: O fim precisa ser depois do início.");
    const motivo = screen.getByLabelText("Motivo (opcional)");
    expect(motivo).toHaveAttribute("aria-invalid", "true");
    expect(motivo).toHaveAccessibleDescription("Atenção: Use até 200 caracteres.");
    // Os valores enviados continuam no formulário, e só esses dois campos erraram.
    expect(within(grupo("horas")).getByLabelText("Data")).toHaveValue("2027-01-14");
    expect(within(grupo("horas")).getByLabelText("Início")).toHaveValue("15:00");
    expect(screen.getByLabelText("Algumas horas")).toBeChecked();
    expect(screen.getAllByRole("alert")).toHaveLength(2);
    expect(salvos).toEqual([]);

    // Dia inteiro que já terminou: o erro fica junto da data final.
    await user.click(screen.getByLabelText("Dia inteiro"));
    const dias = within(grupo("dia-inteiro"));
    await user.type(dias.getByLabelText("Data inicial"), "2027-01-10");
    await user.type(dias.getByLabelText("Data final"), "2027-01-12");
    await user.clear(screen.getByLabelText("Motivo (opcional)"));
    await user.click(screen.getByRole("button", { name: "Salvar bloqueio" }));
    const final = within(grupo("dia-inteiro")).getByLabelText("Data final");
    await vi.waitFor(
      () =>
        expect(final).toHaveAccessibleDescription(
          "Atenção: O bloqueio precisa terminar no futuro.",
        ),
      ESPERA,
    );
    expect(final).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByLabelText("Motivo (opcional)")).not.toHaveAttribute("aria-invalid");
    expect(screen.getAllByRole("alert")).toHaveLength(1);
    expect(salvos).toEqual([]);
  }, 20_000);

  it("shows informe o horario de inicio next to inicio", async () => {
    const user = userEvent.setup();
    const { acao, salvos } = acaoFalsa();
    render(<FormBloqueio id={ID} acao={acao} />);

    // Algumas horas sem início.
    await user.click(screen.getByLabelText("Algumas horas"));
    const horas = within(grupo("horas"));
    await user.type(horas.getByLabelText("Data"), "2027-01-14");
    await user.type(horas.getByLabelText("Fim"), "10:00");
    await user.click(screen.getByRole("button", { name: "Salvar bloqueio" }));

    const inicio = await within(grupo("horas")).findByLabelText("Início", {}, ESPERA);
    await vi.waitFor(() => expect(inicio).toHaveAttribute("aria-invalid", "true"), ESPERA);
    expect(inicio).toHaveAccessibleDescription("Atenção: Informe o horário de início.");
    const fim = within(grupo("horas")).getByLabelText("Fim");
    expect(fim).not.toHaveAttribute("aria-invalid");
    expect(fim).toHaveValue("10:00");
    expect(screen.getAllByRole("alert")).toHaveLength(1);
    expect(screen.queryByText(/O fim precisa ser depois do início/)).toBeNull();
    expect(salvos).toEqual([]);
  }, 20_000);

  it("saves and lists the appointments that stay in the period", async () => {
    const user = userEvent.setup();
    const { acao, salvos } = acaoFalsa([
      {
        startsAt: "2027-01-14T18:00:00Z",
        endsAt: "2027-01-14T18:40:00Z",
        status: "confirmado",
        name: "Maria Souza",
      },
    ]);
    render(<FormBloqueio id={ID} acao={acao} />);

    await user.click(screen.getByLabelText("Algumas horas"));
    const horas = within(grupo("horas"));
    await user.type(horas.getByLabelText("Data"), "2027-01-14");
    await user.type(horas.getByLabelText("Início"), "14:00");
    await user.type(horas.getByLabelText("Fim"), "15:00");
    await user.click(screen.getByRole("button", { name: "Salvar bloqueio" }));

    const aviso = await screen.findByRole("status", {}, ESPERA);
    expect(aviso).toHaveTextContent("Bloqueio salvo.");
    expect(aviso).toHaveTextContent("Este período tem 1 agendamentos. Eles continuam marcados:");
    expect(
      within(aviso)
        .getAllByRole("listitem")
        .map((li) => li.textContent),
    ).toEqual(["quinta-feira, 14 de janeiro, 14:00, Maria Souza"]);
    expect(salvos).toEqual([
      {
        id: ID,
        startsAt: new Date("2027-01-14T18:00:00Z"),
        endsAt: new Date("2027-01-14T19:00:00Z"),
        reason: null,
      },
    ]);
  }, 20_000);
});
