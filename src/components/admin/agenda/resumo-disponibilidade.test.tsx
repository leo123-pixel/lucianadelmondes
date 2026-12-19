import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { RegrasGravadas } from "@/lib/admin/agenda/regras";
import { ResumoDisponibilidade } from "./resumo-disponibilidade";

const faixa = (weekday: number, start_time: string, end_time: string) => ({
  weekday,
  start_time,
  end_time,
});

/** As regras do seed: segunda a sexta, 08:00 às 12:00 e 13:30 às 18:00. */
const SEED: RegrasGravadas = {
  faixas: [1, 2, 3, 4, 5].flatMap((d) => [faixa(d, "13:30", "18:00"), faixa(d, "08:00", "12:00")]),
  antecedencia: 12,
  reagendar: 24,
  intervalo: 30,
};

const linhas = () =>
  within(screen.getByRole("list"))
    .getAllByRole("listitem")
    .map((li) => li.textContent);

describe("ResumoDisponibilidade", () => {
  it("summarizes days ranges lunch notice and deadline", () => {
    const { unmount } = render(<ResumoDisponibilidade regras={SEED} />);
    const cartao = screen.getByRole("region", { name: "Disponibilidade" });
    expect(within(cartao).getByRole("heading", { name: "Disponibilidade" })).toBeInTheDocument();
    // As linhas da captura 12.
    expect(linhas()).toEqual([
      "Seg a sex · 08:00 às 18:00",
      "Intervalo 12:00 às 13:30",
      "Antecedência mínima 12 h",
      "Reagendar até 24 h antes",
    ]);
    expect(within(cartao).getByRole("link", { name: /Editar regras/ })).toHaveAttribute(
      "href",
      "/admin/agenda/disponibilidade",
    );
    unmount();

    // Dias com faixas diferentes viram linhas próprias; dia sem faixa (terça, domingo) fica
    // de fora; dois dias seguidos iguais usam "e".
    render(
      <ResumoDisponibilidade
        regras={{
          faixas: [
            faixa(1, "08:00", "12:00"),
            faixa(3, "09:00", "17:00"),
            faixa(4, "09:00", "17:00"),
            faixa(6, "08:00", "10:00"),
            faixa(6, "10:30", "12:00"),
          ],
          antecedencia: 0,
          reagendar: 168,
          intervalo: 15,
        }}
      />,
    );
    expect(linhas()).toEqual([
      "Seg · 08:00 às 12:00",
      "Qua e qui · 09:00 às 17:00",
      "Sáb · 08:00 às 12:00",
      "Intervalo 10:00 às 10:30",
      "Antecedência mínima 0 h",
      "Reagendar até 168 h antes",
    ]);
  });

  it("says when no day has times", () => {
    render(<ResumoDisponibilidade regras={{ ...SEED, faixas: [] }} />);
    expect(linhas()).toEqual([
      "Sem horários de atendimento.",
      "Antecedência mínima 12 h",
      "Reagendar até 24 h antes",
    ]);
  });
});
