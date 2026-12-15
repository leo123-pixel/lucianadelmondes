import { describe, expect, it, vi } from "vitest";
import { statusDaListagem } from "./existe";
import type { BlogRepository, PostLinha } from "./repository";

const NOW = new Date("2026-12-15T12:00:00Z");

function linha(n: number): PostLinha {
  return {
    id: `p${n}`,
    slug: `post-${n}`,
    title: `Post ${n}`,
    cover_title: null,
    excerpt: null,
    category_id: null,
    category_name: null,
    category_slug: null,
    reading_minutes: 3,
    published_at: new Date(Date.UTC(2026, 10, 30 - n)).toISOString(),
    cover_path: null,
    cover_alt: null,
  };
}

/** Repositório com `total` publicados; a listagem devolve a fatia pedida. */
function repo(total: number): BlogRepository & { listar: ReturnType<typeof vi.fn> } {
  const todas = Array.from({ length: total }, (_, i) => linha(i));
  return {
    categorias: async () => [{ id: "c1", nome: "Zumbido", slug: "zumbido" }],
    listar: vi.fn(async ({ offset, limit }: { offset: number; limit: number }) => ({
      linhas: todas.slice(offset, offset + limit),
      total,
    })),
    porSlug: async () => null,
    candidatosRelacionados: async () => [],
  };
}

describe("blog existe", () => {
  it("answers inexistente for a page beyond the last and existe up to the last", async () => {
    // 15 publicados: o destaque e 14 na grade, 3 páginas.
    const r = repo(15);
    expect(await statusDaListagem(new URLSearchParams("pagina=3"), r, NOW)).toBe("existe");
    expect(await statusDaListagem(new URLSearchParams("pagina=4"), r, NOW)).toBe("inexistente");
    expect(await statusDaListagem(new URLSearchParams("pagina=999"), r, NOW)).toBe("inexistente");
    // Com categoria, sem destaque: 15 em 3 páginas de 6.
    expect(await statusDaListagem(new URLSearchParams("categoria=zumbido&pagina=3"), r, NOW)).toBe(
      "existe",
    );
  });

  it("answers existe for page 1 and an invalid page without asking the database", async () => {
    const r = repo(0);
    for (const busca of ["", "pagina=1", "pagina=abc", "pagina=-2", "pagina=0"]) {
      expect(await statusDaListagem(new URLSearchParams(busca), r, NOW), busca).toBe("existe");
    }
    expect(r.listar).not.toHaveBeenCalled();
  });

  it("answers desconhecido when the database fails, so the page decides", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const r = repo(15);
    r.listar.mockRejectedValue(new Error("fora do ar"));
    expect(await statusDaListagem(new URLSearchParams("pagina=2"), r, NOW)).toBe("desconhecido");
  });
});
