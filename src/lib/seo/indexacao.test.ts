import { describe, expect, it, vi } from "vitest";
import { entradasDoSitemap, regrasDeRobots } from "./indexacao";
import { lerSitemap } from "./sitemap";

const BASE = "https://www.exemplo.com.br/";
const AGORA = new Date("2026-12-16T12:00:00Z");

/** As páginas públicas da spec (SE-02, AC 1), em endereço absoluto. */
const FIXAS = [
  "/",
  "/a-clinica",
  "/servicos",
  "/servicos/avaliacao-auditiva",
  "/servicos/adaptacao-de-aparelho-auditivo",
  "/servicos/manutencao-e-acompanhamento",
  "/servicos/tampoes-personalizados",
  "/aparelhos-auditivos",
  "/aparelhos-auditivos/apps-e-acessorios",
  "/duvidas",
  "/contato",
  "/privacidade",
  "/blog",
  "/agendar",
].map((c) => `https://www.exemplo.com.br${c}`);

const urls = (e: { url: string }[]) => e.map((x) => x.url);

describe("entradasDoSitemap", () => {
  it("lists the fixed pages the active models and the published posts", () => {
    const entradas = entradasDoSitemap(
      BASE,
      [{ slug: "beltone-serene", ativo: true }, { slug: "beltone-rely" }],
      [
        { slug: "sinais", status: "published", published_at: "2026-11-01T10:00:00Z" },
        { slug: "zumbido", published_at: "2026-12-16T11:59:00Z" },
      ],
      AGORA,
    );
    expect(urls(entradas)).toEqual([
      ...FIXAS,
      "https://www.exemplo.com.br/aparelhos-auditivos/beltone-serene",
      "https://www.exemplo.com.br/aparelhos-auditivos/beltone-rely",
      "https://www.exemplo.com.br/blog/sinais",
      "https://www.exemplo.com.br/blog/zumbido",
    ]);
    expect(entradas.find((e) => e.url.endsWith("/blog/sinais"))?.lastModified).toBe(
      "2026-11-01T10:00:00Z",
    );
  });

  it("leaves out landings booking links and the design system", () => {
    const entradas = urls(
      entradasDoSitemap(
        BASE,
        [
          { slug: "beltone-serene", ativo: true },
          { slug: "beltone-inativo", ativo: false },
        ],
        [
          { slug: "rascunho", status: "draft", published_at: null },
          { slug: "agendado", status: "scheduled", published_at: "2027-01-01T12:00:00Z" },
          { slug: "futuro", status: "published", published_at: "2026-12-16T12:01:00Z" },
          { slug: "publicado", status: "published", published_at: "2026-12-01T12:00:00Z" },
        ],
        AGORA,
      ),
    );
    for (const url of entradas) {
      const caminho = new URL(url).pathname;
      expect(caminho).not.toMatch(/^\/(lp|agendamento|design-system)(\/|$)/);
    }
    expect(entradas).not.toContain(
      "https://www.exemplo.com.br/aparelhos-auditivos/beltone-inativo",
    );
    for (const slug of ["rascunho", "agendado", "futuro"]) {
      expect(entradas).not.toContain(`https://www.exemplo.com.br/blog/${slug}`);
    }
    expect(entradas).toContain("https://www.exemplo.com.br/blog/publicado");
    expect(entradas).toHaveLength(FIXAS.length + 2);
  });
});

describe("regrasDeRobots", () => {
  it("on the official domain allows all blocks api and points to the sitemap", () => {
    expect(regrasDeRobots(BASE, true)).toEqual({
      rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/admin/"] },
      sitemap: "https://www.exemplo.com.br/sitemap.xml",
    });
  });

  it("blocks admin in production", () => {
    const regras = regrasDeRobots(BASE, true).rules;
    const disallow = Array.isArray(regras)
      ? regras.flatMap((r) => r.disallow ?? [])
      : regras.disallow;
    expect([disallow].flat()).toContain("/admin/");
    expect([disallow].flat()).toContain("/api/");
  });

  it("off the official domain allows reading and has no sitemap", () => {
    expect(regrasDeRobots(BASE, false)).toEqual({
      rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/admin/"] },
    });
  });
});

describe("sitemap", () => {
  it("lists only the fixed pages when the database fails", async () => {
    const aviso = vi.spyOn(console, "warn").mockImplementation(() => {});
    const entradas = await lerSitemap({
      base: BASE,
      agora: AGORA,
      modelos: () => Promise.reject(new Error("banco fora")),
      artigos: () => Promise.reject(new Error("banco fora")),
    });
    expect(urls(entradas)).toEqual(FIXAS);
    aviso.mockRestore();
  });
});
