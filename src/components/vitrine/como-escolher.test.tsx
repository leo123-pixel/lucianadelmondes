import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ComoEscolher } from "./como-escolher";

describe("como escolher", () => {
  it("shows the four steps in order in an ordered list", () => {
    render(<ComoEscolher />);
    const list = screen.getByRole("list");
    expect(list.tagName).toBe("OL");
    const steps = within(list).getAllByRole("listitem");
    expect(steps.map((s) => s.textContent)).toEqual([
      "IAvaliaçãoExames e conversa sobre a sua rotina.",
      "IISeleçãoOs modelos que fazem sentido para o seu caso, explicados.",
      "IIIAdaptaçãoAjuste fino e orientação de uso.",
      "IVAcompanhamentoRetornos, manutenção e ajustes na clínica ou à distância.",
    ]);
  });

  it("names the section with its heading", () => {
    render(<ComoEscolher id="lp-escolha" />);
    expect(
      screen.getByRole("region", {
        name: "Ninguém escolhe aparelho pela vitrine. Começa pela sua história.",
      }),
    ).toBeVisible();
  });
});
