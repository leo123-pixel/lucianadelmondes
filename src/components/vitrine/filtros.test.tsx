import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Filtros } from "./filtros";

describe("filtros", () => {
  it("each chip links to its filter in the order of the capture", () => {
    render(<Filtros atual={null} />);
    const links = screen.getAllByRole("link");
    expect(links.map((l) => [l.textContent, l.getAttribute("href")])).toEqual([
      ["Todos", "/aparelhos-auditivos"],
      ["Discretos", "/aparelhos-auditivos?filtro=discretos"],
      ["Recarregáveis", "/aparelhos-auditivos?filtro=recarregaveis"],
      ["Conectam ao celular", "/aparelhos-auditivos?filtro=conectam-ao-celular"],
      ["Perdas profundas", "/aparelhos-auditivos?filtro=perdas-profundas"],
    ]);
  });

  it("only the current chip has aria-current", () => {
    const { rerender } = render(<Filtros atual={null} />);
    const current = () =>
      screen
        .getAllByRole("link")
        .filter((l) => l.hasAttribute("aria-current"))
        .map((l) => [l.textContent, l.getAttribute("aria-current")]);
    expect(current()).toEqual([["Todos", "page"]]);
    rerender(<Filtros atual="recarregaveis" />);
    expect(current()).toEqual([["Recarregáveis", "page"]]);
    rerender(<Filtros atual="perdas-profundas" />);
    expect(current()).toEqual([["Perdas profundas", "page"]]);
  });

  it("is a labelled navigation", () => {
    render(<Filtros atual={null} />);
    expect(screen.getByRole("navigation", { name: "Filtrar aparelhos" })).toBeVisible();
  });
});
