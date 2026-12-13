import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const PUBLIC = path.join(process.cwd(), "public", "beltone");
const SEED_SLUGS = [
  "beltone-envision",
  "beltone-commence",
  "beltone-serene",
  "beltone-achieve",
  "beltone-amaze",
  "beltone-rely",
  "beltone-boost-ultra",
  "beltone-boost-max-s",
];

/** Linhas da tabela do manifesto: modelo, arquivo, texto alternativo, origem. */
function manifestRows() {
  return readFileSync(path.join(PUBLIC, "FONTES.md"), "utf8")
    .split("\n")
    .filter((line) => line.startsWith("| beltone-"))
    .map((line) => {
      const [slug, file, alt, origin] = line
        .split("|")
        .slice(1, -1)
        .map((cell) => cell.trim().replace(/^`|`$/g, ""));
      return { slug, file, alt, origin };
    });
}

describe("beltone media", () => {
  it("every manifest row points to an existing webp with alt and origin", () => {
    const rows = manifestRows();
    expect(rows.length).toBeGreaterThan(0);
    for (const row of rows) {
      expect(row.file, row.file).toMatch(new RegExp(`^modelos/${row.slug}/\\d{2}\\.webp$`));
      expect(existsSync(path.join(PUBLIC, row.file)), row.file).toBe(true);
      expect(row.alt.length, row.file).toBeGreaterThan(10);
      expect(row.origin.length, row.file).toBeGreaterThan(5);
    }
  });

  it("each seed model has at least one official photo", () => {
    const slugs = new Set(manifestRows().map((row) => row.slug));
    for (const slug of SEED_SLUGS) expect(slugs.has(slug), slug).toBe(true);
  });
});
