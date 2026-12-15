import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { PostResumo } from "@/lib/blog/listar";
import { DestaqueArtigo } from "./destaque-artigo";

const artigo: PostResumo = {
  slug: "5-sinais-de-que-voce-nao-esta-ouvindo-bem",
  titulo: "5 sinais de que você não está ouvindo bem",
  tituloCapa: "5 sinais de que você não está ouvindo bem",
  resumo:
    "Quase ninguém percebe a própria perda auditiva. Ela é gradual e silenciosa, e quem nota primeiro costuma ser a família.",
  categoria: { nome: "Perda auditiva", slug: "perda-auditiva" },
  minutos: 5,
  publicadoEm: "2026-11-30T12:00:00Z",
  capa: null,
};

function cartao() {
  return screen.getByRole("article");
}

describe("blog destaque", () => {
  it("shows the pill category minutes title excerpt and ler artigo to the post", () => {
    render(<DestaqueArtigo artigo={artigo} />);
    const c = within(cartao());
    expect(c.getByText("Destaque")).toHaveAttribute("data-destaque");
    expect(c.getByText("Perda auditiva · 5 min de leitura")).toBeVisible();
    expect(c.getByRole("heading", { level: 2 })).toHaveTextContent(
      "5 sinais de que você não está ouvindo bem",
    );
    expect(c.getByText(artigo.resumo!)).toBeVisible();
    expect(c.getByRole("link", { name: /Ler artigo/ })).toHaveAttribute(
      "href",
      "/blog/5-sinais-de-que-voce-nao-esta-ouvindo-bem",
    );
  });

  it("keeps the audiogram art decorative on the dark surface", () => {
    render(<DestaqueArtigo artigo={artigo} />);
    expect(cartao()).toHaveAttribute("data-surface", "dark");
    const arte = cartao().querySelector("[data-destaque-arte] svg");
    expect(arte).toHaveAttribute("aria-hidden", "true");
    expect(arte?.querySelector("path")).toHaveAttribute("stroke", "var(--color-ouro)");
  });

  it("without category minutes or excerpt shows no meta and no excerpt line", () => {
    render(<DestaqueArtigo artigo={{ ...artigo, categoria: null, minutos: null, resumo: null }} />);
    expect(cartao().querySelector("[data-post-meta]")).toBeNull();
    expect(cartao().querySelector("[data-post-resumo]")).toBeNull();
    expect(screen.getByRole("link", { name: /Ler artigo/ })).toBeVisible();
  });

  it("shows only the minutes when there is no category", () => {
    render(<DestaqueArtigo artigo={{ ...artigo, categoria: null }} />);
    expect(cartao().querySelector("[data-post-meta]")).toHaveTextContent(/^5 min de leitura$/);
  });
});
