// @vitest-environment node
// Os fixtures ficam dentro do repositório para que lint e Prettier usem a configuração do projeto.
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import ts from "typescript";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const root = path.resolve(__dirname, "../..");
let workDir: string;

function pnpm(script: string, file: string) {
  const result = spawnSync("pnpm", [script, path.relative(root, file)], {
    cwd: root,
    encoding: "utf8",
  });
  return { status: result.status, output: `${result.stdout}${result.stderr}` };
}

beforeAll(() => {
  workDir = mkdtempSync(path.join(root, "tests/tooling/.tmp-"));
});

afterAll(() => {
  rmSync(workDir, { recursive: true, force: true });
});

// Lint e Prettier sobem processos próprios: com a suíte em paralelo passam dos 5 s padrão.
describe("tooling", { timeout: 60_000 }, () => {
  it("tsconfig is strict", () => {
    const configPath = path.join(root, "tsconfig.json");
    const parsed = ts.parseConfigFileTextToJson(configPath, readFileSync(configPath, "utf8"));
    expect(parsed.error).toBeUndefined();
    expect(parsed.config.compilerOptions.strict).toBe(true);
  });

  it("lint fails on a file with a lint error", () => {
    const clean = path.join(workDir, "clean.ts");
    writeFileSync(clean, "export const answer = 42;\n");
    expect(pnpm("lint", clean).status).toBe(0);

    const broken = path.join(workDir, "broken.ts");
    writeFileSync(broken, "let answer = 42;\nexport const value = answer;\n");
    const result = pnpm("lint", broken);
    expect(result.status).not.toBe(0);
    expect(result.output).toContain("prefer-const");
  });

  it("format check fails on an unformatted file", () => {
    const clean = path.join(workDir, "formatted.ts");
    writeFileSync(clean, 'export const answer = { value: "ok" };\n');
    expect(pnpm("format:check", clean).status).toBe(0);

    const messy = path.join(workDir, "messy.ts");
    writeFileSync(messy, "export const answer={value:'ok'}\n");
    const result = pnpm("format:check", messy);
    expect(result.status).not.toBe(0);
    expect(result.output).toContain("messy.ts");
  });
});
