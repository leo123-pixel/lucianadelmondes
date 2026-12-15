import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ChamadaArtigo } from "./chamada-artigo";

describe("blog chamada artigo", () => {
  it("links agendar avaliacao to the evaluation booking", () => {
    render(<ChamadaArtigo />);
    const chamada = screen.getByRole("complementary", { name: "Antes de tratar, entender." });
    expect(within(chamada).getByRole("heading", { level: 2 })).toHaveTextContent(
      /^Antes de tratar, entender\.$/,
    );
    expect(
      within(chamada).getByText("Agende uma avaliação e saia sabendo o que acontece."),
    ).toBeVisible();
    const links = within(chamada).getAllByRole("link");
    expect(links).toHaveLength(1);
    expect(links[0]).toHaveTextContent(/^Agendar avaliação$/);
    expect(links[0]).toHaveAttribute("href", "/agendar?tipo=avaliacao-auditiva");
    // Quadro grafite: o botão ouro fica sobre o escuro, nunca sobre o claro.
    expect(chamada).toHaveAttribute("data-surface", "dark");
  });
});
