import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SeloBeltone } from "./selo-beltone";

describe("selo beltone", () => {
  it("shows the official beltone logo for the surface with the representative label", () => {
    const { container, rerender } = render(<SeloBeltone />);
    const selo = container.querySelector("[data-selo-beltone]");
    expect(selo).toHaveTextContent("Representante oficial");
    expect(selo).not.toHaveTextContent("[");
    expect(screen.getByRole("img", { name: "Beltone" }).getAttribute("src")).toContain(
      "beltone-branco.png",
    );

    rerender(<SeloBeltone tom="claro" />);
    expect(screen.getByRole("img", { name: "Beltone" }).getAttribute("src")).toContain(
      "beltone-azul.png",
    );
  });

  it("uses the distributor artwork when there is one", () => {
    const { container } = render(
      <SeloBeltone
        artwork={{
          src: "/beltone/selo.png",
          alt: "Representante oficial Beltone",
          width: 160,
          height: 80,
        }}
      />,
    );
    expect(screen.getByRole("img", { name: "Representante oficial Beltone" })).toBeInTheDocument();
    expect(container).not.toHaveTextContent("Representante oficial");
  });
});
