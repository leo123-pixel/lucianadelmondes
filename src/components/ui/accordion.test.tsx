import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Accordion } from "./accordion";

const items = [
  { id: "a", pergunta: "Primeira pergunta?", resposta: "Primeira resposta." },
  { id: "b", pergunta: "Segunda pergunta?", resposta: "Segunda resposta." },
];

describe("accordion", () => {
  it("opens only the first question when firstOpen is set", () => {
    const { container } = render(<Accordion items={items} firstOpen />);
    const details = container.querySelectorAll("details");
    expect(details).toHaveLength(2);
    expect(details[0]).toHaveAttribute("open");
    expect(details[1]).not.toHaveAttribute("open");
    // A resposta está no HTML mesmo fechada: legível sem JavaScript.
    expect(screen.getByText("Segunda resposta.")).toBeInTheDocument();
  });

  it("toggles a question with a click on its summary", () => {
    const { container } = render(<Accordion items={items} />);
    const second = container.querySelectorAll("details")[1]!;
    const summary = screen.getByText("Segunda pergunta?").closest("summary")!;
    expect(second).not.toHaveAttribute("open");
    fireEvent.click(summary);
    expect(second).toHaveAttribute("open");
    fireEvent.click(summary);
    expect(second).not.toHaveAttribute("open");
  });
});
