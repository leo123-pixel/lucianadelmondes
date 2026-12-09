import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Eyebrow, FioDourado } from "./eyebrow";

describe("eyebrow", () => {
  it("shows its text and keeps the gold line decorative", () => {
    const { container } = render(
      <>
        <Eyebrow fio>Fonoaudiologia · Campo Grande, MS</Eyebrow>
        <Eyebrow>Você se identifica?</Eyebrow>
        <FioDourado size="longo" />
      </>,
    );

    expect(screen.getByText("Fonoaudiologia · Campo Grande, MS")).toBeInTheDocument();
    expect(screen.getByText("Você se identifica?")).toBeInTheDocument();

    const fios = container.querySelectorAll("[data-fio-dourado]");
    expect(fios).toHaveLength(2);
    for (const fio of fios) {
      expect(fio).toHaveAttribute("aria-hidden", "true");
      expect(fio).toBeEmptyDOMElement();
    }
    // O eyebrow sem fio não tem elemento decorativo.
    expect(
      screen.getByText("Você se identifica?").parentElement?.querySelector("[data-fio-dourado]"),
    ).toBeNull();
  });
});
