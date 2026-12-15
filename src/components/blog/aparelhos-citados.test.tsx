import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AparelhosCitados } from "./aparelhos-citados";

describe("blog aparelhos citados", () => {
  it("links each model to its page", () => {
    render(
      <AparelhosCitados
        modelos={[
          { slug: "beltone-achieve", nome: "Beltone Achieve" },
          { slug: "beltone-envision", nome: "Beltone Envision" },
        ]}
      />,
    );
    const bloco = screen.getByRole("region", { name: "Aparelhos citados neste artigo" });
    expect(within(bloco).getByRole("heading", { level: 2 })).toHaveTextContent(
      /^Aparelhos citados neste artigo$/,
    );
    const links = within(bloco).getAllByRole("link");
    expect(
      links.map((a) => [a.textContent?.replace("→", "").trim(), a.getAttribute("href")]),
    ).toEqual([
      ["Beltone Achieve", "/aparelhos-auditivos/beltone-achieve"],
      ["Beltone Envision", "/aparelhos-auditivos/beltone-envision"],
    ]);
  });

  it("renders nothing without models", () => {
    const { container } = render(<AparelhosCitados modelos={[]} />);
    expect(container).toBeEmptyDOMElement();
    expect(screen.queryByText("Aparelhos citados neste artigo")).toBeNull();
  });
});
