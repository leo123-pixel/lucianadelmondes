// @vitest-environment node
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const roots = ["../../src/components", "../../src/app"].map((dir) => path.resolve(__dirname, dir));

function sources(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) return sources(full);
    return /\.tsx?$/.test(name) && !/\.test\.tsx?$/.test(name) ? [full] : [];
  });
}

// Ouro como cor de texto só chega pelo token da superfície (`text-accent`):
// numa superfície clara ele vira bronze.
const DIRECT_OURO_TEXT =
  /(?:^|[\s"'`:])text-(?:ouro(?:-luz)?|\[(?:#d6a94c|var\(--color-ouro\))\])(?![\w-])/i;

describe("accent", () => {
  it("no component sets the ouro text colour directly", () => {
    const files = roots.flatMap(sources);
    expect(files.length).toBeGreaterThan(10);
    const offenders = files.flatMap((file) =>
      readFileSync(file, "utf8")
        .split("\n")
        .flatMap((line, index) =>
          DIRECT_OURO_TEXT.test(line) ? [`${path.relative(process.cwd(), file)}:${index + 1}`] : [],
        ),
    );
    expect(offenders).toEqual([]);
  });

  it("the pattern catches the forms it bars", () => {
    for (const sample of [
      'className="text-ouro"',
      "hover:text-ouro px-2",
      "text-[#D6A94C]",
      "aria-[current=page]:text-ouro",
      "text-ouro-luz",
    ])
      expect(DIRECT_OURO_TEXT.test(sample), sample).toBe(true);
    for (const sample of [
      "text-accent",
      "bg-ouro text-grafite",
      "border-ouro/50",
      "hover:bg-ouro-luz",
    ])
      expect(DIRECT_OURO_TEXT.test(sample), sample).toBe(false);
  });
});
