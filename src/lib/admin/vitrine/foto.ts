import "server-only";
import sharp from "sharp";
import { TAMANHO_MAXIMO } from "./regras-da-foto";

/** O maior lado da foto publicada: o mesmo das fotos que já estão no site. */
const MAIOR_LADO = 1600;
/** Um arquivo pequeno pode abrir numa imagem enorme: acima disso, não abre. */
const MAXIMO_DE_PIXELS = 100_000_000;

const comeca = (bytes: Buffer, assinatura: number[], a = 0) =>
  assinatura.every((byte, i) => bytes[a + i] === byte);

/** JPG, PNG ou WebP pelo conteúdo; o nome e o tipo que o navegador diz não contam. */
const ehFoto = (bytes: Buffer) =>
  comeca(bytes, [0xff, 0xd8, 0xff]) ||
  comeca(bytes, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]) ||
  (comeca(bytes, [0x52, 0x49, 0x46, 0x46]) && comeca(bytes, [0x57, 0x45, 0x42, 0x50], 8));

/**
 * O WebP que vai para o site (VL-03, AC 5 e 12): de pé, com até 1600 px, em sRGB e sem os
 * dados de local e câmera, que o `sharp` só mantém quando se pede. `null` se não é foto.
 */
export async function prepararFoto(arquivo: Blob): Promise<Buffer | null> {
  if (arquivo.size === 0 || arquivo.size > TAMANHO_MAXIMO) return null;
  const bytes = Buffer.from(await arquivo.arrayBuffer());
  if (!ehFoto(bytes)) return null;
  try {
    return await sharp(bytes, { limitInputPixels: MAXIMO_DE_PIXELS })
      .rotate()
      .resize(MAIOR_LADO, MAIOR_LADO, { fit: "inside", withoutEnlargement: true })
      .webp({ quality: 85 })
      .toBuffer();
  } catch (error) {
    console.warn("vitrine: foto não abriu", error);
    return null;
  }
}
