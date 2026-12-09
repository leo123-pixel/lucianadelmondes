import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { FaixaQueixas } from "./faixa-queixas";

const SEIS = [
  "“Escuto, mas não entendo”",
  "“Parece que todo mundo fala baixo”",
  "“Em casa reclamam do volume da TV”",
  "“Tenho zumbido”",
  "“Não entendo reuniões em grupo”",
  "“Preciso olhar os lábios para entender”",
];

describe("faixa de queixas", () => {
  it("shows the six complaints", () => {
    const { container } = render(<FaixaQueixas />);
    const faixa = screen.getByRole("region", { name: "Queixas que ouvimos no consultório" });

    // Leitor de tela ouve as seis queixas uma vez só, sem os separadores.
    const itens = within(faixa)
      .getAllByRole("listitem")
      .map((li) => li.textContent);
    expect(itens).toEqual(SEIS);

    // A cópia do laço existe, com as mesmas seis, fora da árvore de acessibilidade.
    const listas = container.querySelectorAll("ul");
    expect(listas).toHaveLength(2);
    expect(listas[1]).toHaveAttribute("aria-hidden", "true");
    expect(listas[0]).not.toHaveAttribute("aria-hidden");
    const copia = [...listas[1].querySelectorAll("li:not([aria-hidden])")].map(
      (li) => li.textContent,
    );
    expect(copia).toEqual(SEIS);

    // A trilha roda o laço e a moldura recebe foco para pausar.
    expect(faixa.querySelector(".anim-faixa")).not.toBeNull();
    expect(faixa).toHaveAttribute("tabindex", "0");
  });
});
