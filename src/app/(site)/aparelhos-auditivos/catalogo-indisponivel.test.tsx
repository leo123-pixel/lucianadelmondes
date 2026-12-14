import { render, screen, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { SITE } from "@/content/site";
import { DEFAULT_WHATSAPP_MESSAGE } from "@/content/whatsapp";
import Modelo from "./[modelo]/page";
import Vitrine from "./page";

/**
 * Banco fora do ar (AP-02, AC 8): as páginas pegam a falha do catálogo e mostram o estado
 * de indisponível com as saídas, em vez de cair numa página de erro.
 */
vi.mock("server-only", () => ({}));
vi.mock("@/lib/leads/actions", () => ({ submitLead: vi.fn() }));
vi.mock("next/server", () => ({ connection: async () => {} }));
vi.mock("next/navigation", () => ({
  usePathname: () => "/aparelhos-auditivos/beltone-serene",
  notFound: () => {
    throw new Error("notFound não deveria ser chamado");
  },
}));
vi.mock("@/components/site/com-settings", () => ({
  ComSettings: ({ children }: { children: (s: typeof SITE) => ReactNode }) => children(SITE),
}));
vi.mock("@/lib/settings", () => ({ getPublicSettings: async () => SITE }));
vi.mock("@/lib/catalog/models", async (importOriginal) => {
  const original = await importOriginal<typeof import("@/lib/catalog/models")>();
  return {
    ...original,
    listActiveModels: vi.fn(async () => {
      throw new original.CatalogUnavailable(new Error("fora do ar"));
    }),
  };
});
vi.mock("@/lib/catalog/apps", async () => {
  const { CatalogUnavailable: Unavailable } = await import("@/lib/catalog/models");
  return {
    listActiveAppsWithModels: vi.fn(async () => {
      throw new Unavailable(new Error("fora do ar"));
    }),
  };
});

const MENSAGEM = "Não conseguimos carregar os aparelhos agora.";

function saidas(area: HTMLElement) {
  expect(within(area).getByRole("link", { name: /Agende sua avaliação auditiva/ })).toHaveAttribute(
    "href",
    "/agendar?tipo=avaliacao-auditiva",
  );
  expect(within(area).getByRole("link", { name: /Falar no WhatsApp/ })).toHaveAttribute(
    "href",
    expect.stringMatching(/^https:\/\/wa\.me\//),
  );
}

describe("catalog unavailable", () => {
  beforeEach(() => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
  });

  it("vitrine page shows the unavailable message with scheduling and whatsapp", async () => {
    render(await Vitrine({ searchParams: Promise.resolve({ filtro: "discretos" }) }));
    const grade = screen.getByText(MENSAGEM).closest("[data-grade]") as HTMLElement;
    expect(grade).toHaveAttribute("data-grade", "indisponivel");
    saidas(grade);
    // Sem catálogo não há cartão nenhum, nem lista inventada.
    expect(document.querySelector('[data-grade="modelos"]')).toBeNull();
  });

  it("model page shows the unavailable message and the floating whatsapp", async () => {
    render(
      await Modelo({
        params: Promise.resolve({ modelo: "beltone-serene" }),
        searchParams: Promise.resolve({}),
      }),
    );
    const grade = screen.getByText(MENSAGEM).closest("[data-grade]") as HTMLElement;
    saidas(grade);
    const flutuante = document.querySelector("[data-whatsapp]");
    expect(flutuante).not.toBeNull();
    const href = new URL(flutuante?.getAttribute("href") ?? "");
    expect(href.searchParams.get("text")).toBe(DEFAULT_WHATSAPP_MESSAGE);
  });
});
