import { expect, test } from "@playwright/test";
import { LANDINGS, PAGINAS_FIXAS } from "../src/lib/seo/paginas";
import { PAGINAS_MEDIDAS } from "./limites";

/** O site publicado no endereço provisório (E14, LN-02, AC 1 e 3): fechado ao Google. */
const PUBLICAS = [...new Set([...PAGINAS_FIXAS, ...LANDINGS, ...PAGINAS_MEDIDAS])];

test.describe("provisorio", () => {
  test("every public page is noindex nofollow", async ({ request }) => {
    for (const caminho of PUBLICAS) {
      const resposta = await request.get(caminho);
      expect(resposta.status(), caminho).toBe(200);
      const robots = [
        ...(await resposta.text()).matchAll(/<meta name="robots" content="([^"]*)"/g),
      ].map((m) => m[1]);
      expect(robots, caminho).toEqual(["noindex, nofollow"]);
    }
  });

  test("robots has no sitemap and blocks no public page", async ({ request }) => {
    const linhas = (await (await request.get("/robots.txt")).text())
      .split("\n")
      .map((l) => l.trim().toLowerCase());
    expect(linhas.filter((l) => l.startsWith("sitemap:"))).toEqual([]);
    const bloqueios = linhas
      .filter((l) => l.startsWith("disallow:"))
      .map((l) => l.slice("disallow:".length).trim())
      .filter(Boolean);
    expect(bloqueios).toContain("/admin/");
    for (const caminho of PUBLICAS) {
      expect(
        bloqueios.filter((b) => caminho.startsWith(b)),
        caminho,
      ).toEqual([]);
    }
  });
});
