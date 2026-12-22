import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { Bloqueio } from "@/lib/admin/agenda/bloqueios";
import type { Agendamento } from "@/lib/admin/agenda/leitura";
import { ListaBloqueios, MarcadosNoPeriodo } from "./lista-bloqueios";

const NATAL: Bloqueio = {
  id: "b1",
  inicio: "2026-12-24T04:00:00Z",
  fim: "2026-12-26T04:00:00Z",
  motivo: "Natal",
};
const ag = (id: string, nome: string, inicio: string): Agendamento => ({
  id,
  nome,
  inicio,
  fim: inicio,
  status: "confirmado",
  modalidade: "presencial",
  tipo: "Avaliação auditiva",
  whatsapp: "67991272015",
  email: null,
  modelo: null,
  origem: null,
});

describe("ListaBloqueios", () => {
  it("shows the period and the reason of each block", () => {
    render(<ListaBloqueios bloqueios={[NATAL, { ...NATAL, id: "b2", motivo: null }]} />);
    const [com, sem] = screen.getAllByRole("listitem");
    expect(com).toHaveTextContent("24/12/2026 a 25/12/2026");
    expect(com).toHaveTextContent("Natal");
    expect(sem).not.toHaveTextContent("Natal");
  });

  it("lists the appointments that stay in the period", () => {
    const { rerender } = render(
      <MarcadosNoPeriodo
        agendamentos={[
          ag("1", "Maria Alves", "2026-12-24T14:00:00Z"),
          ag("2", "José Ramos", "2026-12-25T18:00:00Z"),
        ]}
      />,
    );
    expect(screen.getByRole("status")).toHaveTextContent(
      "Este período tem 2 agendamentos. Eles continuam marcados:",
    );
    expect(screen.getAllByRole("listitem").map((li) => li.textContent)).toEqual([
      "Qui 24/12 · 10:00 · Maria Alves",
      "Sex 25/12 · 14:00 · José Ramos",
    ]);
    rerender(<MarcadosNoPeriodo agendamentos={[]} />);
    expect(screen.queryByRole("status")).toBeNull();
  });
});
