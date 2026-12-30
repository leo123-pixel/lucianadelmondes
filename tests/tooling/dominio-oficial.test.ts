// @vitest-environment node
import { spawnSync } from "node:child_process";
import path from "node:path";
import { expect, it } from "vitest";

const root = path.resolve(__dirname, "../..");
/** O domínio com o nome trocado, que não existe no DNS (E14b). Escrito em partes por causa da busca. */
const TROCADO = ["plenitude", "centroauditivo.com"].join("");

/** Onde o nome trocado pode ficar: a migration antiga, a que o corrige e os testes da troca. */
const PERMITIDOS = [
  "e2e/privacidade.spec.ts",
  "src/lib/seo/dominio.test.ts",
  "supabase/migrations/0008_settings.sql",
  "supabase/migrations/0035_dominio_oficial.sql",
  "supabase/tests/0035_dominio_oficial.test.sql",
];

it("no current file cites the swapped domain", () => {
  // `.specs/` é o histórico das decisões.
  const busca = spawnSync("git", ["grep", "-liIF", "--untracked", TROCADO, "--", ".", ":!.specs"], {
    cwd: root,
    encoding: "utf8",
  });
  expect(busca.stderr).toBe("");
  // A lista exata também prova que a busca encontra o que existe.
  expect(busca.stdout.trim().split("\n").sort()).toEqual(PERMITIDOS);
});
