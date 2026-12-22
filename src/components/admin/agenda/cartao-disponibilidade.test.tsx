import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { CartaoDisponibilidade } from "./cartao-disponibilidade";

const linhas = () => screen.queryAllByRole("listitem").map((li) => li.textContent);

describe("CartaoDisponibilidade", () => {
  it("shows the summary and editar regras", () => {
    render(
      <CartaoDisponibilidade
        regras={{
          faixas: [1, 2, 3, 4, 5].flatMap((dia) => [
            { dia, inicio: "08:00", fim: "12:00" },
            { dia, inicio: "13:30", fim: "18:00" },
          ]),
          antecedencia: 12,
          prazo: 24,
          passo: 30,
        }}
      />,
    );
    expect(linhas()).toEqual([
      "Seg a sex · 08:00 às 18:00",
      "Intervalo 12:00 às 13:30",
      "Antecedência mínima 12 h",
      "Reagendar até 24 h antes",
    ]);
    expect(screen.getByRole("link", { name: "Editar regras" })).toHaveAttribute(
      "href",
      "/admin/agenda/disponibilidade",
    );
  });

  it("keeps the title and the link when the rules did not load", () => {
    render(<CartaoDisponibilidade regras={null} />);
    expect(screen.getByText("Disponibilidade")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Editar regras" })).toBeInTheDocument();
    expect(linhas()).toEqual([]);
  });
});
