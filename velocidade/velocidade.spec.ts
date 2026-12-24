import { expect, test } from "@playwright/test";
import { foraDoLimite, PAGINAS_MEDIDAS, type Resultado } from "./limites";

/** As medidas de `medir.ts`, feitas antes dos testes (E14, LN-01, AC 1 a 4). */
const resultados: Resultado[] = JSON.parse(process.env.VELOCIDADE_RESULTADOS ?? "[]");

test.describe("velocidade", () => {
  test.beforeEach(() => {
    expect(resultados.map((r) => r.pagina)).toEqual([...PAGINAS_MEDIDAS]);
  });

  test("every page scores 90 or more", () => {
    expect(foraDoLimite(resultados, "nota")).toEqual([]);
  });

  test("every page paints the main content under 2500 ms", () => {
    expect(foraDoLimite(resultados, "lcp")).toEqual([]);
  });

  test("every page shifts at most 0.1", () => {
    expect(foraDoLimite(resultados, "cls")).toEqual([]);
  });
});
