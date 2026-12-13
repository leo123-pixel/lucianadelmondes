import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AppsResumo } from "./apps-resumo";

const itens = [
  {
    slug: "beltone-hearmax",
    name: "Beltone HearMax",
    description: "Controle discreto pelo celular e ajuste remoto com a fonoaudióloga.",
  },
  {
    slug: "acessorios-sem-fio",
    name: "Acessórios sem fio",
    description: "Transmissor de TV, microfone remoto e controle.",
  },
];

describe("apps resumo", () => {
  it("shows the items it receives, in order, with their descriptions", () => {
    render(<AppsResumo itens={itens} />);
    const cards = within(screen.getByRole("list")).getAllByRole("listitem");
    expect(cards.map((c) => within(c).getByRole("heading").textContent)).toEqual([
      "Beltone HearMax",
      "Acessórios sem fio",
    ]);
    expect(cards[1]).toHaveTextContent("Transmissor de TV, microfone remoto e controle.");
  });

  it("links to the apps and accessories page", () => {
    render(<AppsResumo itens={itens} />);
    expect(
      screen.getByRole("heading", { name: "O aparelho conversa com o seu celular e a sua TV" }),
    ).toBeVisible();
    expect(screen.getByRole("link", { name: /Ver apps e acessórios/ })).toHaveAttribute(
      "href",
      "/aparelhos-auditivos/apps-e-acessorios",
    );
  });

  it("keeps the link when there is no item", () => {
    render(<AppsResumo itens={[]} />);
    expect(screen.queryByRole("list")).toBeNull();
    expect(screen.getByRole("link", { name: /Ver apps e acessórios/ })).toBeVisible();
  });
});
