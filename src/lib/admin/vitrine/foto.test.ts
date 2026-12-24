// @vitest-environment node
import sharp from "sharp";
import { describe, expect, it, vi } from "vitest";
import { prepararFoto } from "./foto";

vi.mock("server-only", () => ({}));

const imagem = (largura: number, altura: number) =>
  sharp({ create: { width: largura, height: altura, channels: 3, background: "#a9762f" } });
const arquivo = (bytes: Uint8Array | string, nome = "foto.jpg", type = "image/jpeg") =>
  new File([bytes as BlobPart], nome, { type });

describe("prepararFoto", () => {
  it("turns jpg png and webp into webp", async () => {
    for (const bytes of [
      await imagem(40, 30).jpeg().toBuffer(),
      await imagem(40, 30).png().toBuffer(),
      await imagem(40, 30).webp().toBuffer(),
    ]) {
      const webp = await prepararFoto(arquivo(bytes));
      expect(await sharp(webp!).metadata()).toMatchObject({
        format: "webp",
        width: 40,
        height: 30,
      });
    }
  });

  it("reduces a big photo to 1600 px and keeps its color", async () => {
    const webp = await prepararFoto(arquivo(await imagem(3200, 1000).png().toBuffer()));
    expect(await sharp(webp!).metadata()).toMatchObject({ width: 1600, height: 500 });
    const { data } = await sharp(webp!).raw().toBuffer({ resolveWithObject: true });
    [0xa9, 0x76, 0x2f].forEach((cor, i) => expect(Math.abs(data[i] - cor)).toBeLessThan(4));
  });

  it("refuses other content under a jpg name", async () => {
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="9" height="9"/>';
    const gif = await imagem(9, 9).gif().toBuffer();
    const cortada = Uint8Array.from([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3]);
    vi.spyOn(console, "warn").mockImplementation(() => {});
    for (const bytes of ["um texto qualquer", svg, gif, cortada, ""])
      expect(await prepararFoto(arquivo(bytes))).toBeNull();
  });

  it("refuses more than 4 MB", async () => {
    const jpg = await imagem(40, 30).jpeg().toBuffer();
    const com = (total: number) => Buffer.concat([jpg, Buffer.alloc(total - jpg.length)]);
    expect(await prepararFoto(arquivo(com(4 * 1024 * 1024)))).not.toBeNull();
    expect(await prepararFoto(arquivo(com(4 * 1024 * 1024 + 1)))).toBeNull();
  });

  it("drops location and camera", async () => {
    const comDados = await imagem(40, 30)
      .withExif({
        IFD0: { Make: "Camera Teste" },
        IFD3: { GPSLatitudeRef: "S", GPSLatitude: "20/1 26/1 0/1" },
      })
      .withMetadata({ orientation: 6 })
      .jpeg()
      .toBuffer();
    const antes = await sharp(comDados).metadata();
    expect(antes.orientation).toBe(6);
    expect(antes.exif?.includes("Camera Teste")).toBe(true);
    const webp = await prepararFoto(arquivo(comDados));
    const { exif, xmp, iptc, orientation, width, height } = await sharp(webp!).metadata();
    expect({ exif, xmp, iptc, orientation }).toEqual({
      exif: undefined,
      xmp: undefined,
      iptc: undefined,
      orientation: undefined,
    });
    // A foto deitada pela câmera sai de pé.
    expect([width, height]).toEqual([30, 40]);
  });
});
