import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Breadcrumb } from "./breadcrumb";

describe("breadcrumb", () => {
  it("links every earlier level", () => {
    render(
      <Breadcrumb
        levels={[
          { label: "Início", href: "/" },
          { label: "Serviços", href: "/servicos" },
          { label: "Avaliação auditiva", href: "/servicos/avaliacao-auditiva" },
        ]}
      />,
    );
    const nav = screen.getByRole("navigation", { name: "Você está em" });
    const links = within(nav).getAllByRole("link");
    expect(links.map((a) => [a.textContent, a.getAttribute("href")])).toEqual([
      ["Início", "/"],
      ["Serviços", "/servicos"],
    ]);
    // O nível atual não é link e é marcado como a página atual.
    const current = within(nav).getByText("Avaliação auditiva");
    expect(current.closest("a")).toBeNull();
    expect(current).toHaveAttribute("aria-current", "page");
  });
});
