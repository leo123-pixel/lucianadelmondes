// @vitest-environment node
import { describe, expect, it } from "vitest";
import { foraDoLimite, type Medida, mediana } from "./limites";

const boa: Medida = { nota: 90, lcp: 2499, cls: 0.1 };
const pagina = (nome: string, ...medidas: Array<Medida | null>) => ({ pagina: nome, medidas });

describe("limites", () => {
  it("names the page the measure and the value over the limit", () => {
    const resultados = [
      pagina("/", boa, boa, boa),
      pagina("/blog", ...Array(3).fill({ nota: 89, lcp: 2500, cls: 0.101 })),
      pagina("/contato", boa, null, boa),
      pagina("/duvidas"),
    ];
    const semMedida = ["/contato: sem medida", "/duvidas: sem medida"];
    expect(foraDoLimite(resultados, "nota")).toEqual(["/blog: nota 89, mínimo 90", ...semMedida]);
    expect(foraDoLimite(resultados, "lcp")).toEqual([
      "/blog: LCP de 2500 ms, limite abaixo de 2500 ms",
      ...semMedida,
    ]);
    expect(foraDoLimite(resultados, "cls")).toEqual([
      "/blog: CLS de 0.101, limite 0.1",
      ...semMedida,
    ]);
  });

  it("uses the median of three runs", () => {
    const r = pagina(
      "/",
      { nota: 100, lcp: 9000, cls: 0 },
      { nota: 40, lcp: 1000, cls: 0.05 },
      { nota: 91, lcp: 1200, cls: 0.9 },
    );
    expect(mediana(r)).toEqual({ nota: 91, lcp: 1200, cls: 0.05 });
    expect(foraDoLimite([r], "nota")).toEqual([]);
  });
});
