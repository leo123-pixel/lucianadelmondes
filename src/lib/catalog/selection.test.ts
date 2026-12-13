import { describe, expect, it } from "vitest";
import { landingModels, otherModels } from "./selection";
import { catalogModel } from "./test-fixtures";

const slugs = (models: { slug: string }[]) => models.map((m) => m.slug);

// Na ordem do catálogo: os destaques não vêm primeiro de propósito.
const catalogo = [
  catalogModel({ slug: "a" }),
  catalogModel({ slug: "b", isFeatured: true }),
  catalogModel({ slug: "c" }),
  catalogModel({ slug: "d", isFeatured: true }),
  catalogModel({ slug: "e" }),
  catalogModel({ slug: "f", isFeatured: true }),
];

describe("catalog selection", () => {
  it("other models puts featured first and leaves out the page model", () => {
    // Da página de "d" (destaque): os outros dois destaques e depois o primeiro comum.
    expect(slugs(otherModels(catalogo, "d"))).toEqual(["b", "f", "a"]);
    // Da página de "a": os três destaques, nenhum comum.
    expect(slugs(otherModels(catalogo, "a"))).toEqual(["b", "d", "f"]);
    // Sem destaque nenhum: os três primeiros que não são a página.
    const semDestaque = catalogo.map((m) => ({ ...m, isFeatured: false }));
    expect(slugs(otherModels(semDestaque, "a"))).toEqual(["b", "c", "d"]);
    // Catálogo pequeno: só o que existe, nunca a própria página.
    expect(slugs(otherModels(catalogo.slice(0, 2), "a"))).toEqual(["b"]);
    expect(otherModels([catalogModel({ slug: "a" })], "a")).toEqual([]);
  });

  it("landing models are the featured or the first three", () => {
    expect(slugs(landingModels(catalogo))).toEqual(["b", "d", "f"]);
    // Um destaque só: a landing mostra esse.
    const umDestaque = catalogo.map((m) => ({ ...m, isFeatured: m.slug === "c" }));
    expect(slugs(landingModels(umDestaque))).toEqual(["c"]);
    // Nenhum destaque: os três primeiros ativos.
    const semDestaque = catalogo.map((m) => ({ ...m, isFeatured: false }));
    expect(slugs(landingModels(semDestaque))).toEqual(["a", "b", "c"]);
    expect(landingModels([])).toEqual([]);
  });
});
