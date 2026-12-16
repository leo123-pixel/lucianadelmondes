// Gera as imagens da marca do E13 (SE-01, AC 4 e 6) a partir da logo oficial:
//   - public/og/plenitude.png: 1200 × 630, a logo sobre o grafite e "Ouça a vida em plenitude.";
//   - src/app/icon.png (32 × 32) e src/app/apple-icon.png (180 × 180): a orelha da logo,
//     recortada sem mudar o desenho, sobre fundo transparente.
// Usa o Chromium do Playwright e a Cormorant Garamond do Google Fonts (precisa de rede).
// Uso: node scripts/gerar-imagens-marca.mjs
import { readFileSync, mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");
const logo = `data:image/png;base64,${readFileSync(join(raiz, "public/brand/logo-plenitude.png")).toString("base64")}`;

// Paleta do Manual (src/app/globals.css).
const GRAFITE = "#1d1d1c";
const OURO = "#d6a94c";

/**
 * A orelha na logo de 946 × 345: da borda esquerda até o fim da curva de cima (x 186), de
 * cima a baixo. A letra "P" começa em x 130 e a curva da orelha passa por trás dela, então
 * um recorte retangular leva junto o começo do "P" e do "C" (ver o relatório do E13/T3).
 */
const ORELHA = { x: 0, y: 0, largura: 187, altura: 345 };

const browser = await chromium.launch();
try {
  // Imagem de compartilhamento.
  const og = await browser.newPage({
    viewport: { width: 1200, height: 630 },
    deviceScaleFactor: 1,
  });
  await og.setContent(`<!doctype html>
<html lang="pt-BR"><head>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@1,500&display=block">
<style>
  html, body { margin: 0; width: 1200px; height: 630px; background: ${GRAFITE}; }
  body { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 44px; }
  img { width: 760px; height: auto; display: block; }
  .fio { width: 120px; height: 1px; background: ${OURO}; }
  p { margin: 0; font-family: "Cormorant Garamond", Georgia, serif; font-style: italic;
      font-weight: 500; font-size: 60px; line-height: 1; color: ${OURO}; }
</style></head>
<body><img src="${logo}" alt=""><div class="fio"></div><p>Ouça a vida em plenitude.</p></body></html>`);
  await og.evaluate(async () => {
    await document.fonts.ready;
    if (![...document.fonts].some((f) => f.status === "loaded")) {
      throw new Error("A Cormorant Garamond não carregou.");
    }
  });
  mkdirSync(join(raiz, "public/og"), { recursive: true });
  await og.screenshot({ path: join(raiz, "public/og/plenitude.png"), type: "png" });
  await og.close();

  // Ícones: o recorte da orelha, inteiro e centrado num quadrado transparente.
  for (const [lado, arquivo] of [
    [32, "src/app/icon.png"],
    [180, "src/app/apple-icon.png"],
  ]) {
    const pagina = await browser.newPage({
      viewport: { width: lado, height: lado },
      deviceScaleFactor: 1,
    });
    await pagina.setContent(`<!doctype html><html><head><style>
  html, body { margin: 0; width: ${lado}px; height: ${lado}px; background: transparent; }
  canvas { display: block; }
</style></head><body><canvas width="${lado}" height="${lado}"></canvas></body></html>`);
    await pagina.evaluate(
      async ({ logo, o, lado }) => {
        const img = new Image();
        img.src = logo;
        await img.decode();
        const escala = Math.min(lado / o.largura, lado / o.altura);
        const w = o.largura * escala;
        const h = o.altura * escala;
        const ctx = document.querySelector("canvas").getContext("2d");
        ctx.imageSmoothingQuality = "high";
        ctx.drawImage(img, o.x, o.y, o.largura, o.altura, (lado - w) / 2, (lado - h) / 2, w, h);
      },
      { logo, o: ORELHA, lado },
    );
    await pagina.screenshot({ path: join(raiz, arquivo), type: "png", omitBackground: true });
    await pagina.close();
  }
} finally {
  await browser.close();
}
