import { render, screen, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { SITE } from "@/content/site";
import { DEFAULT_WHATSAPP_MESSAGE } from "@/content/whatsapp";
import type { BlogRepository } from "@/lib/blog/repository";
import ArtigoPage, { generateMetadata } from "./page";

/**
 * Banco fora do ar na página do artigo (BP-04, AC 14): a página real, com o repositório
 * falhando, mostra a mensagem com as duas saídas em vez de um 404 ou de uma página de erro.
 */
const falha = async () => {
  throw new Error("fora do ar");
};
const falhando: BlogRepository = {
  categorias: falha,
  listar: falha,
  porSlug: falha,
  candidatosRelacionados: falha,
};

vi.mock("server-only", () => ({}));
vi.mock("next/server", () => ({ connection: async () => {} }));
vi.mock("next/navigation", () => ({
  usePathname: () => "/blog/5-sinais-de-que-voce-nao-esta-ouvindo-bem",
  notFound: () => {
    throw new Error("notFound não deveria ser chamado");
  },
}));
vi.mock("@/components/site/com-settings", () => ({
  ComSettings: ({ children }: { children: (s: typeof SITE) => ReactNode }) => children(SITE),
}));
vi.mock("@/lib/blog/repository", async (importOriginal) => {
  const original = await importOriginal<typeof import("@/lib/blog/repository")>();
  return { ...original, criarRepositorio: () => falhando };
});

const params = Promise.resolve({ slug: "5-sinais-de-que-voce-nao-esta-ouvindo-bem" });

describe("blog artigo page", () => {
  beforeEach(() => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
  });

  it("shows the unavailable state when the database fails", async () => {
    render(await ArtigoPage({ params }));
    const estado = document.querySelector('[data-estado="indisponivel"]') as HTMLElement;
    expect(
      within(estado).getByRole("heading", {
        level: 1,
        name: "Não conseguimos carregar este artigo agora.",
      }),
    ).toBeVisible();
    expect(within(estado).getByRole("link", { name: /Ver todos os artigos/ })).toHaveAttribute(
      "href",
      "/blog",
    );
    const whatsapp = within(estado).getByRole("link", { name: /Falar no WhatsApp/ });
    const href = new URL(whatsapp.getAttribute("href") ?? "");
    expect(href.origin + href.pathname).toBe(`https://wa.me/${SITE.whatsapp}`);
    expect(href.searchParams.get("text")).toBe(DEFAULT_WHATSAPP_MESSAGE);
    expect(within(estado).getAllByRole("link")).toHaveLength(2);
    // Nada do artigo nem schema inventados.
    expect(document.querySelector('script[type="application/ld+json"]')).toBeNull();
    expect(screen.queryByText("Antes de tratar, entender.")).toBeNull();
    // A página não vira 404: o título é o do blog.
    expect((await generateMetadata({ params })).title).toBe("Blog | Plenitude Centro Auditivo");
  });
});
