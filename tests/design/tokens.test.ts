// @vitest-environment node
import { readFileSync } from "node:fs";
import path from "node:path";
import { compile } from "@tailwindcss/node";
import { describe, expect, it } from "vitest";

const cssPath = path.resolve(__dirname, "../../src/app/globals.css");
const css = readFileSync(cssPath, "utf8");

const BRAND_COLORS = {
  ouro: "#d6a94c",
  grafite: "#1d1d1c",
  "off-white": "#f3f3f2",
  "ouro-luz": "#f2dc9b",
  bronze: "#8c6a2e",
  "grafite-medio": "#383837",
  "cinza-nevoa": "#c6c6c4",
};

async function buildWith(candidates: string[]) {
  const compiler = await compile(css, {
    base: path.dirname(cssPath),
    onDependency: () => {},
  });
  return compiler.build(candidates);
}

describe("tokens", () => {
  it("theme defines exactly the seven brand colors", async () => {
    const theme = css.match(/@theme\s*\{([\s\S]*?)\n\}/)?.[1] ?? "";
    const declared = Object.fromEntries(
      [...theme.matchAll(/--color-([a-z-]+):\s*([^;]+);/g)].map(([, name, value]) => [
        name,
        value.trim().toLowerCase(),
      ]),
    );
    expect(declared).toEqual(BRAND_COLORS);
    expect(theme).toMatch(/--color-\*:\s*initial;/);

    // O Tailwind compilado gera utilitários para as 7 cores, com os hex do Manual...
    const brand = await buildWith(Object.keys(BRAND_COLORS).map((name) => `bg-${name}`));
    for (const [name, hex] of Object.entries(BRAND_COLORS)) {
      expect(brand).toContain(`.bg-${name}`);
      expect(brand.toLowerCase()).toContain(`--color-${name}: ${hex}`);
    }

    // ...e nenhum para a paleta padrão.
    const defaults = [
      "bg-white",
      "bg-black",
      "text-red-500",
      "bg-gray-100",
      "text-amber-400",
      "border-neutral-200",
    ];
    const built = await buildWith(defaults);
    for (const candidate of defaults) {
      expect(built).not.toContain(`.${candidate}`);
    }
  });
});
