import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Card } from "./card";

describe("card", () => {
  it("renders the light dark and featured tones", () => {
    render(
      <>
        <Card tone="light" as="article">
          <h3>Avaliação auditiva</h3>
        </Card>
        <Card tone="dark">
          <h3>Aparelho auditivo</h3>
        </Card>
        <Card tone="featured" href="/avaliacao-auditiva">
          <h3>Em destaque</h3>
        </Card>
      </>,
    );

    const light = screen.getByRole("article");
    expect(light).toHaveAttribute("data-tone", "light");
    expect(light).toHaveAttribute("data-surface", "light");
    expect(light).toContainElement(screen.getByRole("heading", { name: "Avaliação auditiva" }));

    const dark = screen.getByRole("heading", { name: "Aparelho auditivo" }).parentElement;
    expect(dark).toHaveAttribute("data-tone", "dark");
    expect(dark).toHaveAttribute("data-surface", "dark");

    // O cartão de destaque com href é um único link com o título como nome.
    const featured = screen.getByRole("link", { name: "Em destaque" });
    expect(featured).toHaveAttribute("href", "/avaliacao-auditiva");
    expect(featured).toHaveAttribute("data-tone", "featured");
    expect(featured).toHaveAttribute("data-surface", "dark");
  });
});
