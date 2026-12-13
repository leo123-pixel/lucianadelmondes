import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { catalogModel } from "@/lib/catalog/test-fixtures";
import { OutrosModelos } from "./outros-modelos";

describe("outros modelos", () => {
  it("shows a card for each model it receives", () => {
    render(
      <OutrosModelos
        modelos={[
          catalogModel({ slug: "beltone-envision", name: "Beltone Envision" }),
          catalogModel({ slug: "beltone-rely", name: "Beltone Rely" }),
        ]}
      />,
    );
    const section = screen.getByRole("region", { name: "Outros aparelhos Beltone" });
    const links = within(section).getAllByRole("link");
    expect(links.map((l) => l.getAttribute("href"))).toEqual([
      "/aparelhos-auditivos/beltone-envision",
      "/aparelhos-auditivos/beltone-rely",
    ]);
  });

  it("renders nothing without other models", () => {
    const { container } = render(<OutrosModelos modelos={[]} />);
    expect(container).toBeEmptyDOMElement();
  });
});
