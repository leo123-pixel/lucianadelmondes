import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PaginacaoBlog } from "./paginacao-blog";

function links() {
  return screen.getAllByRole("link");
}

describe("blog paginacao", () => {
  it("links one page each marks the current and keeps category and search", () => {
    render(<PaginacaoBlog pagina={2} paginas={3} categoria="zumbido" q="zumbido no ouvido" />);
    expect(links().map((l) => [l.textContent, l.getAttribute("href")])).toEqual([
      ["1", "/blog?categoria=zumbido&q=zumbido+no+ouvido&pagina=1"],
      ["2", "/blog?categoria=zumbido&q=zumbido+no+ouvido&pagina=2"],
      ["3", "/blog?categoria=zumbido&q=zumbido+no+ouvido&pagina=3"],
    ]);
    expect(
      links()
        .filter((l) => l.hasAttribute("aria-current"))
        .map((l) => [l.textContent, l.getAttribute("aria-current")]),
    ).toEqual([["2", "page"]]);
  });

  it("without category or search links only the page", () => {
    render(<PaginacaoBlog pagina={1} paginas={2} categoria={null} q={null} />);
    expect(links().map((l) => l.getAttribute("href"))).toEqual([
      "/blog?pagina=1",
      "/blog?pagina=2",
    ]);
    expect(links()[0]).toHaveAttribute("aria-current", "page");
  });

  it("renders nothing with a single page", () => {
    const { container } = render(<PaginacaoBlog pagina={1} paginas={1} categoria={null} q="x" />);
    expect(container).toBeEmptyDOMElement();
  });

  it("is a labelled navigation with targets of at least 44 px", () => {
    render(<PaginacaoBlog pagina={1} paginas={3} categoria={null} q={null} />);
    expect(screen.getByRole("navigation", { name: "Páginas" })).toBeVisible();
    // 48 px por 48 px, como os círculos da captura.
    for (const l of links()) expect(l).toHaveClass("size-12");
  });
});
