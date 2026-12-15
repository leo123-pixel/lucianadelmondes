import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { CabecalhoArtigo, type CabecalhoArtigoProps } from "./cabecalho-artigo";

const artigo: CabecalhoArtigoProps["artigo"] = {
  titulo: "5 sinais de que você não está ouvindo bem",
  resumo:
    "Quase ninguém percebe a própria perda auditiva. Ela é gradual e silenciosa, e quem nota primeiro costuma ser a família.",
  categoria: { nome: "Perda auditiva", slug: "perda-auditiva" },
  autora: "Luciana Delmondes",
  // 15/12/2026 às 01:30 em UTC ainda é 14/12 em Campo Grande (UTC-4).
  publicadoEm: "2026-12-15T01:30:00Z",
  minutos: 5,
};

function trilha() {
  return screen.getByRole("navigation", { name: "Você está em" });
}

describe("blog cabecalho artigo", () => {
  it("links blog and the category in the breadcrumb", () => {
    render(<CabecalhoArtigo artigo={artigo} />);
    const links = within(trilha()).getAllByRole("link");
    expect(links.map((a) => [a.textContent, a.getAttribute("href")])).toEqual([
      ["Blog", "/blog"],
      ["Perda auditiva", "/blog?categoria=perda-auditiva"],
    ]);
    expect(trilha()).toHaveTextContent(/^Blog\/Perda auditiva$/);
  });

  it("shows only blog in the breadcrumb without a category", () => {
    render(<CabecalhoArtigo artigo={{ ...artigo, categoria: null }} />);
    const links = within(trilha()).getAllByRole("link");
    expect(links.map((a) => [a.textContent, a.getAttribute("href")])).toEqual([["Blog", "/blog"]]);
    expect(trilha()).toHaveTextContent(/^Blog$/);
  });

  it("shows title excerpt author fonoaudiologa date and minutes", () => {
    render(<CabecalhoArtigo artigo={artigo} />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      /^5 sinais de que você não está ouvindo bem$/,
    );
    expect(document.querySelector("[data-artigo-resumo]")).toHaveTextContent(
      /^Quase ninguém percebe a própria perda auditiva\. Ela é gradual e silenciosa, e quem nota primeiro costuma ser a família\.$/,
    );
    const autoria = document.querySelector("[data-artigo-autoria]")!;
    expect(autoria).toHaveTextContent("Luciana Delmondes · Fonoaudióloga");
    const data = within(autoria as HTMLElement).getByText("14 de dezembro de 2026");
    expect(data.tagName).toBe("TIME");
    expect(data).toHaveAttribute("datetime", "2026-12-15T01:30:00Z");
    expect(autoria).toHaveTextContent("14 de dezembro de 2026 · 5 min de leitura");
    // Foto da autora ainda é marcador, até o ensaio chegar.
    expect(document.querySelector("[data-foto-autora]")).toHaveTextContent(
      "[Foto Luciana Delmondes]",
    );
  });

  it("shows no excerpt line without an excerpt", () => {
    render(<CabecalhoArtigo artigo={{ ...artigo, resumo: null }} />);
    expect(document.querySelector("[data-artigo-resumo]")).toBeNull();
    expect(screen.getByRole("heading", { level: 1 })).toBeVisible();
  });

  it("never writes dra", () => {
    const { container } = render(<CabecalhoArtigo artigo={artigo} />);
    expect(container).not.toHaveTextContent(/Dra\b/i);
    // O número do CRFa é flag desligada (AD-006): não aparece.
    expect(container).not.toHaveTextContent(/CRFa/i);
  });
});
