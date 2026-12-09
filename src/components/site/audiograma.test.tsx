import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Audiograma } from "./audiograma";

describe("audiograma", () => {
  it("renders the seven frequencies and the caption", () => {
    const { container } = render(<Audiograma />);
    const rotulos = [...container.querySelectorAll("svg text")].map((t) => t.textContent);
    expect(rotulos).toEqual(["250", "500", "1k", "2k", "4k", "6k", "8k Hz"]);
    const figure = container.querySelector("figure");
    expect(figure?.querySelector("figcaption")).toHaveTextContent(
      "Ilustrativo · cada audiograma é lido junto com a sua história",
    );
    // A curva existe e é desenhada pela animação da marca.
    expect(container.querySelector("svg path.desenha-curva")).not.toBeNull();
  });

  it("exposes a text description", () => {
    render(<Audiograma />);
    const img = screen.getByRole("img", {
      name: "Ilustração de um audiograma com a curva de limiar auditivo",
    });
    expect(img).toHaveAccessibleDescription(/250 Hz/);
    expect(img).toHaveAccessibleDescription(/8 kHz/);
    expect(img).toHaveAccessibleDescription(/agudos/);
  });
});
