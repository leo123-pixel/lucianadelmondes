import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SeloBeltone } from "./selo-beltone";

describe("selo beltone", () => {
  it("renders the placeholder while the artwork is missing", () => {
    const { container, rerender } = render(<SeloBeltone />);
    const selo = container.querySelector("[data-selo-beltone]");
    expect(selo?.textContent?.toUpperCase()).toBe("[SELO OFICIAL BELTONE]");
    expect(selo).toHaveAttribute("data-placeholder");
    expect(container.querySelector("img")).toBeNull();

    rerender(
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
    expect(container.querySelector("[data-placeholder]")).toBeNull();
  });
});
