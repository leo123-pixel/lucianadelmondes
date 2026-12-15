import { render, screen, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { SITE } from "@/content/site";
import { DEFAULT_WHATSAPP_MESSAGE } from "@/content/whatsapp";
import type { BlogRepository } from "@/lib/blog/repository";
import Blog from "./page";

/**
 * Estados de `/blog` que o banco local não produz (BP-02, AC 14 e 15): blog sem artigo
 * publicado e banco fora do ar. A página real roda com o repositório trocado.
 */
const repo = vi.hoisted(() => ({ atual: null as BlogRepository | null }));

vi.mock("server-only", () => ({}));
vi.mock("next/server", () => ({ connection: async () => {} }));
vi.mock("next/navigation", () => ({
  usePathname: () => "/blog",
  notFound: () => {
    throw new Error("notFound não deveria ser chamado");
  },
}));
vi.mock("@/components/site/com-settings", () => ({
  ComSettings: ({ children }: { children: (s: typeof SITE) => ReactNode }) => children(SITE),
}));
vi.mock("@/lib/blog/repository", async (importOriginal) => {
  const original = await importOriginal<typeof import("@/lib/blog/repository")>();
  return { ...original, criarRepositorio: () => repo.atual };
});

const CATEGORIAS = [
  { id: "c1", nome: "Perda auditiva", slug: "perda-auditiva" },
  { id: "c2", nome: "Zumbido", slug: "zumbido" },
];

const falha = async () => {
  throw new Error("fora do ar");
};

describe("blog page", () => {
  beforeEach(() => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
  });

  it("shows the empty state when no post is published", async () => {
    repo.atual = {
      categorias: async () => CATEGORIAS,
      listar: async () => ({ linhas: [], total: 0 }),
      porSlug: async () => null,
      candidatosRelacionados: async () => [],
    };
    render(await Blog({ searchParams: Promise.resolve({}) }));
    const estado = document.querySelector("[data-estado]") as HTMLElement;
    expect(estado).toHaveAttribute("data-estado", "vazio");
    expect(within(estado).getByText("Ainda não há artigos publicados.")).toBeVisible();
    expect(screen.queryByText("Nenhum artigo encontrado.")).toBeNull();
    // Sem artigo, nem destaque nem cartão; a busca e os chips continuam.
    expect(screen.queryByText("Destaque")).toBeNull();
    expect(document.querySelector("[data-post]")).toBeNull();
    expect(screen.getByRole("searchbox", { name: "Buscar artigos" })).toBeVisible();
    expect(screen.getByRole("link", { name: "Todos" })).toHaveAttribute("aria-current", "page");
  });

  it("shows the unavailable state with both exits when the database fails", async () => {
    repo.atual = {
      categorias: falha,
      listar: falha,
      porSlug: falha,
      candidatosRelacionados: falha,
    };
    render(await Blog({ searchParams: Promise.resolve({ q: "zumbido" }) }));
    const estado = document.querySelector("[data-estado]") as HTMLElement;
    expect(estado).toHaveAttribute("data-estado", "indisponivel");
    expect(within(estado).getByText("Não conseguimos carregar os artigos agora.")).toBeVisible();
    expect(
      within(estado).getByRole("link", { name: /Agende sua avaliação auditiva/ }),
    ).toHaveAttribute("href", "/agendar?tipo=avaliacao-auditiva");
    const whatsapp = within(estado).getByRole("link", { name: /Falar no WhatsApp/ });
    const href = new URL(whatsapp.getAttribute("href") ?? "");
    expect(href.origin + href.pathname).toBe(`https://wa.me/${SITE.whatsapp}`);
    expect(href.searchParams.get("text")).toBe(DEFAULT_WHATSAPP_MESSAGE);
    // Nada de artigo inventado nem de página de erro.
    expect(document.querySelector("[data-post]")).toBeNull();
    expect(screen.queryByText("Ainda não há artigos publicados.")).toBeNull();
  });
});
