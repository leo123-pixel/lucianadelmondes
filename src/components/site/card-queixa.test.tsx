import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { CardQueixa } from "./card-queixa";

describe("card queixa", () => {
  it("renders number and sentence in both tones", () => {
    render(
      <>
        <CardQueixa numero="01" frase="Escuto, mas não entendo o que dizem." />
        <CardQueixa
          numero="06"
          frase="Preciso olhar os lábios para entender."
          tone="dark"
          link={{ href: "/agendar", label: "Vamos entender juntos" }}
        />
      </>,
    );
    const [claro, escuro] = document.querySelectorAll("[data-card-queixa]");

    expect(claro).toHaveAttribute("data-tone", "light");
    expect(claro).toHaveAttribute("data-surface", "light");
    expect(claro.querySelector("[data-numero]")).toHaveTextContent("01");
    expect(claro).toHaveTextContent("Escuto, mas não entendo o que dizem.");
    expect(claro.querySelector("a")).toBeNull();

    expect(escuro).toHaveAttribute("data-tone", "dark");
    expect(escuro).toHaveAttribute("data-surface", "dark");
    expect(escuro.querySelector("[data-numero]")).toHaveTextContent("06");
    // O número vem antes da frase, e o link fecha o cartão.
    expect(escuro.firstElementChild).toHaveAttribute("data-numero");
    const link = screen.getByRole("link", { name: "Vamos entender juntos" });
    expect(link).toHaveAttribute("href", "/agendar");
    expect(escuro.lastElementChild).toBe(link);
    expect(link.querySelector('[data-arrow][aria-hidden="true"]')).toHaveTextContent("→");
  });
});
