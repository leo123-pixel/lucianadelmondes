import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Passos } from "./passos";

const itens = () =>
  within(screen.getByRole("list", { name: "Passos do agendamento" })).getAllByRole("listitem");

describe("booking steps", () => {
  it("lists the five steps in order and marks the current one", () => {
    render(<Passos atual={1} />);
    const lista = itens();
    expect(lista.map((li) => li.textContent?.replace(/^\d/, ""))).toEqual([
      "Atendimento",
      "Modalidade",
      "Dia e horário",
      "Seus dados",
      "Confirmação",
    ]);
    expect(lista[0]).toHaveAttribute("aria-current", "step");
    expect(lista.filter((li) => li.hasAttribute("aria-current"))).toHaveLength(1);
    expect(lista.filter((li) => li.hasAttribute("data-feito"))).toHaveLength(0);
  });

  it("marks the earlier steps done", () => {
    render(<Passos atual={4} />);
    const lista = itens();
    expect(lista[3]).toHaveAttribute("aria-current", "step");
    for (const li of lista.slice(0, 3)) {
      expect(li).toHaveAttribute("data-feito");
      expect(li).toHaveTextContent("(feito)");
    }
    expect(lista[4]).not.toHaveAttribute("data-feito");
    expect(lista[4]).not.toHaveTextContent("(feito)");
  });

  it("marks step 2 done when it is skipped", () => {
    // Tipo só presencial: do passo 1 direto ao 3.
    render(<Passos atual={3} />);
    const lista = itens();
    expect(lista[1]).toHaveAttribute("data-feito");
    expect(lista[1]).toHaveTextContent("Modalidade (feito)");
    expect(lista[2]).toHaveAttribute("aria-current", "step");
  });
});
