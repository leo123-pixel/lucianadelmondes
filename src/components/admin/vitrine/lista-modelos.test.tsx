import { render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { ModeloNaLista } from "@/lib/admin/vitrine/leitura";
import { ListaModelos } from "./lista-modelos";

vi.mock("server-only", () => ({}));

const modelo = (extra: Partial<ModeloNaLista> = {}): ModeloNaLista => ({
  id: "m1",
  nome: "Beltone Serene",
  rotulo: "Discreto",
  ativo: true,
  destaque: true,
  foto: "/beltone/modelos/beltone-serene/01.webp",
  ...extra,
});
const OCULTO = modelo({
  id: "m2",
  nome: "Beltone Boost Max S",
  rotulo: null,
  ativo: false,
  destaque: false,
  foto: null,
});

describe("ListaModelos", () => {
  it("shows every field of active and hidden models", () => {
    const { container } = render(<ListaModelos modelos={[modelo(), OCULTO]} editavel />);
    const [, ativo, oculto] = screen.getAllByRole("row");
    for (const texto of ["Beltone Serene", "Discreto", "Ativo", "Destaque"])
      expect(within(ativo).getByText(texto)).toBeInTheDocument();
    expect(within(ativo).queryByText("Sem foto")).toBeNull();
    expect(container.querySelector("img")?.getAttribute("src")).toContain("beltone-serene");
    expect(within(ativo).getByRole("link", { name: "Editar Beltone Serene" })).toHaveAttribute(
      "href",
      "/admin/vitrine/m1",
    );
    expect(within(oculto).getByText("Oculto")).toBeInTheDocument();
    expect(within(oculto).queryByText("Destaque")).toBeNull();
    expect(within(oculto).getByRole("link", { name: /^Editar/ })).toHaveAttribute(
      "href",
      "/admin/vitrine/m2",
    );
    expect(
      screen.getByText(
        'Sem campo de preço. Termos como "grátis", "promoção" e "R$" são bloqueados ao salvar.',
      ),
    ).toBeInTheDocument();
  });

  it("names the empty frame of a model without photo", () => {
    render(<ListaModelos modelos={[OCULTO]} editavel />);
    expect(screen.getByText("Sem foto")).toBeInTheDocument();
  });

  it("shows the empty message", () => {
    render(<ListaModelos modelos={[]} editavel />);
    expect(screen.getByText("Nenhum modelo cadastrado.")).toBeInTheDocument();
    expect(screen.queryByRole("table")).toBeNull();
  });

  it("hides the buttons from the reception", () => {
    render(<ListaModelos modelos={[modelo()]} editavel={false} />);
    expect(screen.getByText("Beltone Serene")).toBeInTheDocument();
    expect(screen.queryByRole("link")).toBeNull();
    expect(screen.queryByText("Ações")).toBeNull();
  });
});
