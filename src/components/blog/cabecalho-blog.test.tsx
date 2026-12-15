import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { CabecalhoBlog } from "./cabecalho-blog";

function form() {
  return screen.getByRole("searchbox", { name: "Buscar artigos" }).closest("form")!;
}

describe("blog cabecalho", () => {
  it("shows the eyebrow the title and the text of the capture", () => {
    render(<CabecalhoBlog q={null} categoria={null} />);
    expect(screen.getByText("Blog")).toBeVisible();
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "Para entender a sua audição",
    );
    expect(
      screen.getByText("Artigos curtos, com fontes, para você e para a sua família."),
    ).toBeVisible();
  });

  it("shows the search field with its placeholder and accessible name", () => {
    render(<CabecalhoBlog q={null} categoria={null} />);
    const campo = screen.getByRole("searchbox", { name: "Buscar artigos" });
    expect(campo).toHaveAttribute("placeholder", "Buscar: zumbido, aparelho, audiograma");
    expect(campo).toHaveAttribute("name", "q");
    expect(campo).toHaveValue("");
  });

  it("is a get form to the blog with the current search and the current category hidden", () => {
    render(<CabecalhoBlog q="zumbido" categoria="perda-auditiva" />);
    const f = form();
    expect(f).toHaveAttribute("method", "get");
    expect(f).toHaveAttribute("action", "/blog");
    expect(screen.getByRole("searchbox", { name: "Buscar artigos" })).toHaveValue("zumbido");
    const ocultos = [...f.querySelectorAll('input[type="hidden"]')].map((i) => [
      i.getAttribute("name"),
      i.getAttribute("value"),
    ]);
    expect(ocultos).toEqual([["categoria", "perda-auditiva"]]);
    // A busca nova volta para a página 1: o formulário não leva `pagina`.
    expect(f.querySelector('[name="pagina"]')).toBeNull();
  });

  it("without a category sends only the search", () => {
    render(<CabecalhoBlog q={null} categoria={null} />);
    expect(form().querySelectorAll('input[type="hidden"]')).toHaveLength(0);
  });
});
