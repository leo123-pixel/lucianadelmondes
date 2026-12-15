import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { Categoria } from "@/lib/blog/repository";
import { ChipsCategorias } from "./chips-categorias";

/** As 6 categorias em `sort_order` (AD-014). */
const CATEGORIAS: Categoria[] = [
  { id: "1", nome: "Perda auditiva", slug: "perda-auditiva" },
  { id: "2", nome: "Aparelhos auditivos", slug: "aparelhos-auditivos" },
  { id: "3", nome: "Zumbido", slug: "zumbido" },
  { id: "4", nome: "Saúde auditiva no trabalho", slug: "saude-auditiva-no-trabalho" },
  { id: "5", nome: "Prevenção e proteção", slug: "prevencao-e-protecao" },
  { id: "6", nome: "Tecnologia em aparelhos auditivos", slug: "tecnologia-em-aparelhos-auditivos" },
];

function chips() {
  return screen.getAllByRole("link").map((l) => [l.textContent, l.getAttribute("href")]);
}

function atuais() {
  return screen
    .getAllByRole("link")
    .filter((l) => l.hasAttribute("aria-current"))
    .map((l) => [l.textContent, l.getAttribute("aria-current")]);
}

describe("blog chips", () => {
  it("shows todos and one chip per category in order", () => {
    render(<ChipsCategorias categorias={CATEGORIAS} atual={null} q={null} />);
    expect(chips()).toEqual([
      ["Todos", "/blog"],
      ["Perda auditiva", "/blog?categoria=perda-auditiva"],
      ["Aparelhos auditivos", "/blog?categoria=aparelhos-auditivos"],
      ["Zumbido", "/blog?categoria=zumbido"],
      ["Saúde auditiva no trabalho", "/blog?categoria=saude-auditiva-no-trabalho"],
      ["Prevenção e proteção", "/blog?categoria=prevencao-e-protecao"],
      ["Tecnologia em aparelhos auditivos", "/blog?categoria=tecnologia-em-aparelhos-auditivos"],
    ]);
  });

  it("keeps the search in every chip and goes back to page 1", () => {
    render(<ChipsCategorias categorias={CATEGORIAS.slice(0, 2)} atual={null} q="perda & ouvido" />);
    expect(chips()).toEqual([
      ["Todos", "/blog?q=perda+%26+ouvido"],
      ["Perda auditiva", "/blog?categoria=perda-auditiva&q=perda+%26+ouvido"],
      ["Aparelhos auditivos", "/blog?categoria=aparelhos-auditivos&q=perda+%26+ouvido"],
    ]);
    for (const [, href] of chips()) expect(href).not.toContain("pagina");
  });

  it("marks only the current chip with aria-current", () => {
    const { rerender } = render(<ChipsCategorias categorias={CATEGORIAS} atual={null} q={null} />);
    expect(atuais()).toEqual([["Todos", "page"]]);
    rerender(<ChipsCategorias categorias={CATEGORIAS} atual={CATEGORIAS[2]!} q="zumbido" />);
    expect(atuais()).toEqual([["Zumbido", "page"]]);
  });

  it("is a labelled navigation", () => {
    render(<ChipsCategorias categorias={CATEGORIAS} atual={null} q={null} />);
    expect(screen.getByRole("navigation", { name: "Filtrar artigos" })).toBeVisible();
  });
});
