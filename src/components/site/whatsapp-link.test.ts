import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = join(__dirname, "..", "..");

/** Onde o número de content/site.ts é só o valor de reserva enquanto `settings` chega. */
const FALLBACKS = new Set(["components/site/site-shell.tsx", "app/design-system/page.tsx"]);

function sources(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return sources(path);
    return /\.tsx?$/.test(name) && !/\.test\.tsx?$/.test(name) ? [path] : [];
  });
}

describe("whatsapp links", () => {
  it("read the number from settings, never from site content", () => {
    const hardCoded = sources(ROOT)
      .map((path) => relative(ROOT, path))
      .filter((path) => !FALLBACKS.has(path))
      .filter((path) => readFileSync(join(ROOT, path), "utf8").includes("SITE.whatsapp"));
    expect(hardCoded).toEqual([]);
  });
});
