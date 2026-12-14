import { render, screen, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import { SITE } from "@/content/site";
import { catalogModel } from "@/lib/catalog/test-fixtures";
import { GradeModelos } from "./grade-modelos";

// O número do WhatsApp vem de settings; aqui, o padrão do site.
vi.mock("@/components/site/com-settings", () => ({
  ComSettings: ({ children }: { children: (s: typeof SITE) => ReactNode }) => children(SITE),
}));

const serene = catalogModel({
  slug: "beltone-serene",
  name: "Beltone Serene",
  label: "Discreto",
  indicatedFor: "Quem tem receio de o aparelho aparecer",
  photos: [{ src: "/beltone/modelos/beltone-serene/01.webp", alt: "Beltone Serene champanhe" }],
});
const rely = catalogModel({ slug: "beltone-rely", name: "Beltone Rely" });

function exits() {
  expect(screen.getByRole("link", { name: /Agende sua avaliação auditiva/ })).toHaveAttribute(
    "href",
    "/agendar?tipo=avaliacao-auditiva",
  );
  expect(screen.getByRole("link", { name: /Falar no WhatsApp/ })).toHaveAttribute(
    "href",
    expect.stringMatching(/^https:\/\/wa\.me\//),
  );
}

describe("vitrine grid", () => {
  it("shows one card per model in the given order, each linking to its page", () => {
    render(<GradeModelos modelos={[serene, rely]} totalAtivos={8} />);
    const items = within(screen.getByRole("list")).getAllByRole("listitem");
    expect(items.map((li) => within(li).getByRole("heading").textContent)).toEqual([
      "Beltone Serene",
      "Beltone Rely",
    ]);
    expect(within(items[0]!).getByRole("link")).toHaveAttribute(
      "href",
      "/aparelhos-auditivos/beltone-serene",
    );
    expect(items[0]).toHaveTextContent("Indicado para: Quem tem receio de o aparelho aparecer");
    expect(within(items[0]!).getByRole("img", { name: "Beltone Serene champanhe" })).toBeVisible();
    expect(items[1]).toHaveTextContent("[Foto oficial Beltone Rely]");
  });

  it("shows the empty filter message with the link to all models", () => {
    render(<GradeModelos modelos={[]} totalAtivos={8} />);
    expect(screen.getByText("Nenhum aparelho com esse filtro.")).toBeVisible();
    expect(screen.getByRole("link", { name: /Ver todos os aparelhos/ })).toHaveAttribute(
      "href",
      "/aparelhos-auditivos",
    );
    expect(screen.queryByRole("link", { name: /Falar no WhatsApp/ })).toBeNull();
  });

  it("with no active model hides the link to all models", () => {
    render(<GradeModelos modelos={[]} totalAtivos={0} />);
    expect(screen.getByText("Nenhum aparelho com esse filtro.")).toBeVisible();
    expect(screen.queryByRole("link", { name: /Ver todos os aparelhos/ })).toBeNull();
    exits();
  });

  it("shows the unavailable message with scheduling and whatsapp buttons", () => {
    render(<GradeModelos indisponivel />);
    expect(screen.getByText("Não conseguimos carregar os aparelhos agora.")).toBeVisible();
    expect(screen.queryByRole("list")).toBeNull();
    exits();
  });
});
