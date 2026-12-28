// @vitest-environment node
import { statSync } from "node:fs";
import sharp from "sharp";
import { describe, expect, it } from "vitest";

const ORIGINAL = "public/brand/logo-plenitude.png";
const LEVE = "public/brand/logo-plenitude-leve.webp";
const GRAFITE = "#1d1d1c";

describe("logo leve", () => {
  it("has at most 40 KB the proportion and the colours of the original", async () => {
    expect(statSync(LEVE).size).toBeLessThanOrEqual(40 * 1024);

    const original = await sharp(ORIGINAL).metadata();
    const leve = await sharp(LEVE).metadata();
    expect(leve.height).toBeGreaterThanOrEqual(144);
    expect(leve.width).toBe(Math.round((original.width * leve.height) / original.height));

    // Sobre o grafite, cada canal difere em média menos de 1 em 255 da original reduzida.
    const pixels = (imagem) => imagem.flatten({ background: GRAFITE }).raw().toBuffer();
    const a = await pixels(sharp(ORIGINAL).resize(leve.width, leve.height));
    const b = await pixels(sharp(LEVE));
    expect(b.length).toBe(a.length);
    let soma = 0;
    for (let i = 0; i < a.length; i++) soma += Math.abs(a[i] - b[i]);
    expect(soma / a.length).toBeLessThan(1);
  });
});
