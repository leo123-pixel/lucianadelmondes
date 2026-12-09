// @vitest-environment node
import { spawnSync } from "node:child_process";
import path from "node:path";
import { describe, expect, it } from "vitest";

const root = path.resolve(__dirname, "../..");
const script = path.join(root, "scripts/require-supabase.mjs");
// Só o node e as ferramentas do sistema: a CLI do projeto fica em node_modules/.bin.
const systemPath = [path.dirname(process.execPath), "/usr/bin", "/bin"].join(path.delimiter);

function runGuard(pathEnv: string) {
  const result = spawnSync(process.execPath, [script], {
    cwd: root,
    encoding: "utf8",
    env: { ...process.env, PATH: pathEnv },
  });
  return { status: result.status, output: `${result.stdout}${result.stderr}` };
}

// A CLI é um script node: com a suíte em paralelo passa dos 5 s padrão.
describe("require-supabase", { timeout: 60_000 }, () => {
  it("prints the install command when the CLI is missing", () => {
    const withCli = runGuard(
      [path.join(root, "node_modules/.bin"), systemPath].join(path.delimiter),
    );
    expect(withCli.status).toBe(0);

    const withoutCli = runGuard(systemPath);
    expect(withoutCli.status).toBe(1);
    expect(withoutCli.output).toContain("pnpm add -D supabase");
  });
});
