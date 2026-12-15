import { describe, expect, it } from "vitest";
import { foraDoAlcance, planoDaPagina, POR_PAGINA, totalDePaginas } from "./paginacao";

describe("blog paginacao", () => {
  it("plans six posts per page after the destaque", () => {
    expect(POR_PAGINA).toBe(6);
    // Página 1: o destaque e os 6 seguintes (o 1º ao 7º artigo).
    expect(planoDaPagina({ filtrado: false, pagina: 1 })).toEqual({
      offset: 0,
      limit: 7,
      comDestaque: true,
    });
    // Página 2 começa no oitavo artigo; a 3, no décimo quarto.
    expect(planoDaPagina({ filtrado: false, pagina: 2 })).toEqual({
      offset: 7,
      limit: 6,
      comDestaque: false,
    });
    expect(planoDaPagina({ filtrado: false, pagina: 3 })).toEqual({
      offset: 13,
      limit: 6,
      comDestaque: false,
    });
  });

  it("plans six posts per page without destaque under a filter or a search", () => {
    expect(planoDaPagina({ filtrado: true, pagina: 1 })).toEqual({
      offset: 0,
      limit: 6,
      comDestaque: false,
    });
    expect(planoDaPagina({ filtrado: true, pagina: 2 })).toEqual({
      offset: 6,
      limit: 6,
      comDestaque: false,
    });
  });

  it("counts the pages with 0 1 7 8 and 13 posts", () => {
    const sem = [0, 1, 7, 8, 13].map((total) => totalDePaginas({ filtrado: false, total }));
    expect(sem).toEqual([1, 1, 1, 2, 2]);
    const com = [0, 1, 7, 8, 13].map((total) => totalDePaginas({ filtrado: true, total }));
    expect(com).toEqual([1, 1, 2, 2, 3]);
  });

  it("puts a page beyond the last out of range", () => {
    expect(foraDoAlcance(3, 2)).toBe(true);
    expect(foraDoAlcance(2, 2)).toBe(false);
    expect(foraDoAlcance(1, 1)).toBe(false);
  });
});
