import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Section } from "./section";

describe("section", () => {
  it("sets data-surface for each surface", () => {
    render(
      <>
        <Section surface="dark" aria-label="escura">
          <p>conteúdo escuro</p>
        </Section>
        <Section surface="light" aria-label="clara" id="clara">
          <p>conteúdo claro</p>
        </Section>
      </>,
    );

    const dark = screen.getByRole("region", { name: "escura" });
    expect(dark.tagName).toBe("SECTION");
    expect(dark).toHaveAttribute("data-surface", "dark");
    expect(dark).toHaveTextContent("conteúdo escuro");

    const light = screen.getByRole("region", { name: "clara" });
    expect(light).toHaveAttribute("data-surface", "light");
    expect(light).toHaveAttribute("id", "clara");
    expect(light).toHaveTextContent("conteúdo claro");
  });
});
