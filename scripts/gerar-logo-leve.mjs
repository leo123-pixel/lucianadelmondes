// Gera a logo que o site mostra (E14, LN-01, AC 5) a partir da oficial: só reduz, sem mudar
// cor, forma nem proporção. Tem 144 px de altura, o dobro da maior logo da tela (rodapé, 72 px).
// Uso: node scripts/gerar-logo-leve.mjs
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const marca = join(dirname(fileURLToPath(import.meta.url)), "../public/brand");

const { size, width, height } = await sharp(join(marca, "logo-plenitude.png"))
  .resize({ height: 144 })
  .webp({ nearLossless: true, quality: 40, effort: 6 })
  .toFile(join(marca, "logo-plenitude-leve.webp"));
console.log(`logo-plenitude-leve.webp: ${width} × ${height}, ${size} bytes`);
