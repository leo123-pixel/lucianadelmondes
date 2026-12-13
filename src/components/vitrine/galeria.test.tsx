import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Galeria } from "./galeria";

const fotos = [
  { src: "/beltone/modelos/beltone-serene/01.webp", alt: "Beltone Serene microRIE champanhe" },
  { src: "/beltone/modelos/beltone-serene/02.webp", alt: "Portfólio completo Beltone Serene" },
  { src: "/beltone/modelos/beltone-serene/03.webp", alt: "Família Beltone Serene lado a lado" },
];

describe("galeria", () => {
  it("shows each image with its alt or the labelled placeholder", () => {
    const { rerender } = render(<Galeria nome="Beltone Serene" fotos={fotos} />);
    // A foto grande começa na primeira, com o texto alternativo dela.
    expect(screen.getAllByRole("img")).toHaveLength(1);
    expect(screen.getByRole("img")).toHaveAccessibleName("Beltone Serene microRIE champanhe");
    // Cada foto tem a sua miniatura, nomeada pelo texto alternativo; a atual está marcada.
    const thumbs = screen.getAllByRole("button");
    expect(
      thumbs.map((b) => [b.getAttribute("aria-label"), b.getAttribute("aria-pressed")]),
    ).toEqual([
      ["Ver foto: Beltone Serene microRIE champanhe", "true"],
      ["Ver foto: Portfólio completo Beltone Serene", "false"],
      ["Ver foto: Família Beltone Serene lado a lado", "false"],
    ]);
    // Cada miniatura leva a sua foto para o painel grande.
    for (const [i, foto] of fotos.entries()) {
      fireEvent.click(screen.getAllByRole("button")[i]!);
      expect(screen.getByRole("img")).toHaveAccessibleName(foto.alt);
      expect(screen.getAllByRole("button")[i]).toHaveAttribute("aria-pressed", "true");
    }
    expect(screen.queryByText(/\[Foto oficial/)).toBeNull();

    // Sem foto: o marcador com o nome, sem imagem e sem miniaturas.
    rerender(<Galeria nome="Beltone Achieve" fotos={[]} />);
    expect(screen.getByText("[Foto oficial Beltone Achieve]")).toBeVisible();
    expect(screen.queryByRole("img")).toBeNull();
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("shows no thumbnails for a single photo", () => {
    render(<Galeria nome="Beltone Rely" fotos={fotos.slice(0, 1)} />);
    expect(screen.getByRole("img")).toHaveAccessibleName("Beltone Serene microRIE champanhe");
    expect(screen.queryByRole("button")).toBeNull();
  });
});
