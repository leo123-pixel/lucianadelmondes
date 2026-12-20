// @vitest-environment node
import { describe, expect, it } from "vitest";
import { caminhoDoRelatorio, execucoes, veredito } from "./lighthouse-veredito.mjs";

const SETE = [
  "/",
  "/aparelhos-auditivos",
  "/aparelhos-auditivos/beltone-envision",
  "/lp/avaliacao-auditiva",
  "/lp/aparelhos-auditivos",
  "/blog",
  "/blog/5-sinais-de-que-voce-nao-esta-ouvindo-bem",
];

/** Relatório mínimo no formato do Lighthouse 12. */
function lhr({ nota = 0.95, lcp = 1800, status = 200 } = {}) {
  return {
    categories: { performance: { score: nota } },
    audits: {
      "largest-contentful-paint": { numericValue: lcp },
      "network-requests": {
        details: {
          items: [
            { url: "http://localhost/x", resourceType: "Document", statusCode: status },
            { url: "http://localhost/a.css", resourceType: "Stylesheet", statusCode: 200 },
          ],
        },
      },
    },
  };
}

const tres = (pagina, valores) => valores.map((v) => ({ pagina, lhr: lhr(v) }));

describe("lighthouse", () => {
  it("pages are the seven pages of the spec with three runs each", () => {
    const lista = execucoes();
    expect(lista).toHaveLength(21);
    expect([...new Set(lista.map((e) => e.pagina))]).toEqual(SETE);
    for (const pagina of SETE)
      expect(lista.filter((e) => e.pagina === pagina).map((e) => e.execucao)).toEqual([1, 2, 3]);
  });

  it("keeps each report under the lighthouse folder", () => {
    const caminhos = execucoes().map((e) => e.relatorio);
    expect(new Set(caminhos).size).toBe(21);
    for (const c of caminhos) expect(c).toMatch(/^lighthouse\/[a-z0-9-]+-[123]\.report\.json$/);
    expect(caminhoDoRelatorio("/", 1)).toBe("lighthouse/home-1.report.json");
    expect(caminhoDoRelatorio("/aparelhos-auditivos/beltone-envision", 3)).toBe(
      "lighthouse/aparelhos-auditivos--beltone-envision-3.report.json",
    );
  });
});

describe("veredito", () => {
  it("fails a page whose median score is below 90 and names it", () => {
    const r = veredito([
      ...tres("/blog", [{ nota: 0.95 }, { nota: 0.85 }, { nota: 0.88 }]),
      ...tres("/", [{ nota: 0.99 }, { nota: 0.8 }, { nota: 0.92 }]),
    ]);
    expect(r.ok).toBe(false);
    expect(r.falhas).toEqual(["/blog: nota 88 (mínimo 90)"]);
    expect(r.tabela).toEqual([
      { pagina: "/blog", nota: 88, lcp: 1800 },
      { pagina: "/", nota: 92, lcp: 1800 },
    ]);
  });

  it("passes a page whose median score is 90", () => {
    const r = veredito(tres("/blog", [{ nota: 0.9 }, { nota: 0.89 }, { nota: 0.99 }]));
    expect(r).toEqual({
      ok: true,
      falhas: [],
      avisos: [],
      tabela: [{ pagina: "/blog", nota: 90, lcp: 1800 }],
    });
  });

  it("warns about a page whose median lcp is 2.5 s or more without failing and names it", () => {
    const r = veredito([
      ...tres("/lp/avaliacao-auditiva", [{ lcp: 2400 }, { lcp: 2500 }, { lcp: 2600 }]),
      ...tres("/blog", [{ lcp: 2400 }, { lcp: 2600 }, { lcp: 2499 }]),
    ]);
    expect(r.ok).toBe(true);
    expect(r.falhas).toEqual([]);
    expect(r.avisos).toEqual(["/lp/avaliacao-auditiva: LCP 2,5 s (precisa ficar abaixo de 2,5 s)"]);
  });

  it("passes a page whose median lcp is just under 2.5 s", () => {
    const r = veredito(tres("/", [{ lcp: 2499 }, { lcp: 3000 }, { lcp: 1000 }]));
    expect(r.ok).toBe(true);
    expect(r.avisos).toEqual([]);
    expect(r.tabela).toEqual([{ pagina: "/", nota: 95, lcp: 2499 }]);
  });

  it("fails a page that did not answer 200 and names it", () => {
    const r = veredito([
      ...tres("/aparelhos-auditivos/beltone-envision", [{}, { status: 404 }, {}]),
      ...tres("/blog", [{}, {}, {}]),
    ]);
    expect(r.ok).toBe(false);
    expect(r.falhas).toEqual(["/aparelhos-auditivos/beltone-envision: respondeu 404"]);
  });

  it("fails a page lighthouse could not open and names it", () => {
    const semNota = { ...lhr(), runtimeError: { code: "NO_FCP" } };
    semNota.categories.performance.score = null;
    const r = veredito([
      { pagina: "/blog", erro: "Chrome não abriu" },
      ...tres("/blog", [{}, {}]),
      { pagina: "/", lhr: semNota },
      ...tres("/", [{}, {}]),
      ...tres("/lp/aparelhos-auditivos", [{}, {}, {}]),
    ]);
    expect(r.ok).toBe(false);
    expect(r.falhas).toEqual([
      "/blog: o Lighthouse não abriu a página (Chrome não abriu)",
      "/: o Lighthouse não abriu a página (NO_FCP)",
    ]);
  });
});
