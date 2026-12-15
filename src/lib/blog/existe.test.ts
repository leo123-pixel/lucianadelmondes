import { describe, expect, it, vi } from "vitest";
import { statusDaListagem, statusDoArtigo } from "./existe";
import type { BlogRepository, PostCompleto, PostLinha } from "./repository";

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

function post(status: string, published_at: string | null): PostCompleto {
  return {
    ...linha(1),
    status,
    published_at,
    content_html: "<p>Texto.</p>",
    author_name: "Luciana Delmondes",
    sources: [],
    seo_title: null,
    seo_description: null,
    updated_at: "2026-11-01T12:00:00Z",
    modelos: [],
  };
}

/** Repositório que devolve o post dado para qualquer slug, como o banco devolveria. */
function comPost(p: PostCompleto | null): BlogRepository & { porSlug: ReturnType<typeof vi.fn> } {
  return { ...repo(0), porSlug: vi.fn(async () => p) };
}

describe("blog existe artigo", () => {
  it("answers existe only for a published post whose time has come", async () => {
    const passado = "2026-11-28T12:00:00Z";
    const futuro = "2026-12-16T12:00:00Z";
    expect(await statusDoArtigo("a", comPost(post("published", passado)), NOW)).toBe("existe");
    // Mesmo que o banco devolva: rascunho, agendado, sem data e data futura não existem.
    for (const p of [
      post("draft", passado),
      post("scheduled", futuro),
      post("scheduled", passado),
      post("published", futuro),
      post("published", null),
      null,
    ]) {
      expect(await statusDoArtigo("a", comPost(p), NOW)).toBe("inexistente");
    }
  });

  it("answers inexistente without asking the database for a malformed slug", async () => {
    const r = comPost(post("published", "2026-11-28T12:00:00Z"));
    for (const slug of ["", "Artigo", "a--b", "-a", "a b", "a%20b"]) {
      expect(await statusDoArtigo(slug, r, NOW), slug).toBe("inexistente");
    }
    expect(r.porSlug).not.toHaveBeenCalled();
  });

  it("answers desconhecido when the database fails, so the page decides", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const r = comPost(null);
    r.porSlug.mockRejectedValue(new Error("fora do ar"));
    expect(await statusDoArtigo("5-sinais", r, NOW)).toBe("desconhecido");
  });
});
