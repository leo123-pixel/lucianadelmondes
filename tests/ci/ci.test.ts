// @vitest-environment node
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const ci = readFileSync(path.resolve(__dirname, "../../.github/workflows/ci.yml"), "utf8");

/** As linhas de um job de `ci.yml`: da chave `  <nome>:` até o próximo job. */
function job(nome: string) {
  const linhas = ci.split("\n");
  const inicio = linhas.indexOf(`  ${nome}:`);
  if (inicio < 0) return null;
  const fim = linhas.findIndex((l, i) => i > inicio && /^ {2}\S/.test(l));
  return linhas.slice(inicio, fim < 0 ? undefined : fim);
}

/** Os passos do job, cada um com o texto de suas linhas (sem comentários). */
function passos(nome: string) {
  const linhas = (job(nome) ?? []).filter((l) => !/^\s*#/.test(l));
  const lista: string[][] = [];
  for (const l of linhas) {
    if (/^ {6}- /.test(l)) lista.push([l.trim().replace(/^- /, "")]);
    else if (lista.length && /^ {8}/.test(l)) lista.at(-1)!.push(l.trim());
  }
  return lista;
}

const indice = (lista: string[][], linha: string) =>
  lista.findIndex((p) => p.some((l) => l === linha));

describe("ci", () => {
  it("runs pnpm lighthouse after the build", () => {
    const lista = passos("lighthouse");
    expect(lista.length).toBeGreaterThan(0);
    const navegador = indice(lista, "run: pnpm exec playwright install --with-deps chromium");
    const banco = lista.findIndex((p) =>
      p.some((l) => l.startsWith("run: pnpm exec supabase start")),
    );
    const env = lista.findIndex((p) => p.some((l) => l === "} > .env.local"));
    const build = indice(lista, "run: pnpm build");
    const medir = indice(lista, "run: pnpm lighthouse");
    for (const i of [navegador, banco, env, build, medir]) expect(i).toBeGreaterThanOrEqual(0);
    expect(banco).toBeLessThan(build);
    expect(env).toBeLessThan(build);
    expect(navegador).toBeLessThan(medir);
    expect(build).toBeLessThan(medir);
    // O script do pacote é o que mede.
    const pacote = JSON.parse(readFileSync(path.resolve(__dirname, "../../package.json"), "utf8"));
    expect(pacote.scripts.lighthouse).toBe("node scripts/lighthouse.mjs");
  });

  it("uploads the lighthouse folder even when the job fails", () => {
    const lista = passos("lighthouse");
    const medir = indice(lista, "run: pnpm lighthouse");
    const envio = lista.findIndex((p) => p[0]!.startsWith("uses: actions/upload-artifact@"));
    expect(envio).toBeGreaterThan(medir);
    expect(lista[envio]).toEqual(
      expect.arrayContaining(["if: always()", "name: lighthouse", "path: lighthouse"]),
    );
  });
});
