// @vitest-environment node
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { findForbiddenTerms } from "@/lib/compliance/forbidden-terms";

const raiz = path.resolve(__dirname, "../..");
const ler = (arquivo: string) => readFileSync(path.join(raiz, arquivo), "utf8");

const doc = ler("docs/lancamento.md");
const plano = ler("docs/plan/PLAN.md");

function arquivos(dir: string): string[] {
  return readdirSync(dir).flatMap((nome) => {
    const caminho = path.join(dir, nome);
    return statSync(caminho).isDirectory() ? arquivos(caminho) : [caminho];
  });
}

/** Os passos `## <n>. <título>`, com o número, o título e o texto de cada um. */
const passos = doc
  .split(/^## /m)
  .slice(1)
  .flatMap((bloco) => {
    const [titulo, ...resto] = bloco.split("\n");
    const m = /^(\d+)\. (.+)$/.exec(titulo!.trim());
    return m ? [{ numero: Number(m[1]), titulo: m[2]!, texto: resto.join("\n") }] : [];
  });

/** A ordem da spec (QA-06, AC 1). */
const ORDEM = [
  /^Contas e segredos de produção$/,
  /^Domínio e HTTPS$/,
  /^E-mail do domínio$/,
  /^Migrations e deploy$/,
  /^Primeira conta do painel$/,
  /^GA4 e Meta$/,
  /^Search Console$/,
  /^Smoke test$/,
  /^Primeira semana$/,
];

const passo = (titulo: RegExp) => passos.find((p) => titulo.test(p.titulo))!.texto;

/** O código que lê variáveis de ambiente: app, scripts, e2e, workflows e configuração. */
const codigo = [
  ...arquivos(path.join(raiz, "src")),
  ...arquivos(path.join(raiz, "scripts")),
  ...arquivos(path.join(raiz, "e2e")),
  ...arquivos(path.join(raiz, ".github/workflows")),
  path.join(raiz, "playwright.config.ts"),
]
  .filter((a) => /\.(ts|tsx|mjs|yml)$/.test(a) && !/\.test\.(ts|tsx|mjs)$/.test(a))
  .map((a) => readFileSync(a, "utf8"))
  .join("\n");

/** Linhas de uma seção `#### <titulo>` do plano que são itens de lista. */
function itensDoPlano(titulo: string) {
  const inicio = plano.indexOf(`#### ${titulo}`);
  const fim = plano.indexOf("\n#", inicio + 1);
  return plano
    .slice(inicio, fim)
    .split("\n")
    .filter((l) => l.startsWith("- "))
    .map((l) => l.slice(2));
}

describe("lancamento doc", () => {
  it("lists the steps in order", () => {
    expect(passos.map((p) => p.numero)).toEqual(ORDEM.map((_, i) => i + 1));
    passos.forEach((p, i) => expect(p.titulo, `passo ${p.numero}`).toMatch(ORDEM[i]!));
    // O que cada passo da spec pede.
    expect(passo(/^Domínio/)).toMatch(/apex[^\n]*leva ao www/);
    expect(passo(/^Domínio/)).toContain("HTTPS");
    for (const registro of ["SPF", "DKIM", "DMARC", "Resend"]) {
      expect(passo(/^E-mail/), registro).toContain(registro);
    }
    expect(passo(/^Migrations/)).toContain("`.github/workflows/deploy.yml`");
    expect(ler(".github/workflows/deploy.yml")).toMatch(/^name: Produção$/m);
    expect(passo(/^Primeira conta/)).toContain("pnpm admin:criar");
    expect(ler("package.json")).toContain('"admin:criar"');
    expect(passo(/^Smoke/)).toContain("SMOKE_URL=");
    expect(passo(/^Smoke/)).toContain("e2e/lancamento.spec.ts");
    expect(existsSync(path.join(raiz, "e2e/lancamento.spec.ts"))).toBe(true);
    expect(passo(/^Primeira semana/).length).toBeGreaterThan(200);
    // Nenhum termo proibido no checklist.
    expect(findForbiddenTerms(doc)).toEqual([]);
  });

  it("every env var exists in the code", () => {
    const spans = [...doc.matchAll(/`([^`]+)`/g)].map((m) => m[1]!);
    const citadas = [
      ...new Set(spans.flatMap((s) => s.match(/\b[A-Z][A-Z0-9]*(?:_[A-Z0-9]+)+\b/g) ?? [])),
    ];
    expect(citadas.length).toBeGreaterThan(15);
    for (const nome of citadas) expect(codigo.includes(nome), nome).toBe(true);
    // Cada variável do `.env.example` está no checklist, para a produção ou fora dela.
    const exemplo = [...ler(".env.example").matchAll(/^([A-Z][A-Z0-9_]+)=/gm)].map((m) => m[1]!);
    expect(exemplo.length).toBeGreaterThan(10);
    for (const nome of exemplo) expect(citadas, nome).toContain(nome);
    // Os segredos do workflow de produção.
    for (const nome of [
      ...ler(".github/workflows/deploy.yml").matchAll(/(?:secrets|vars)\.([A-Z_]+)/g),
    ].map((m) => m[1]!)) {
      expect(citadas, nome).toContain(nome);
    }
  });

  it("repeats the ga4 and meta account settings of the plan", () => {
    const configuracoes = itensDoPlano("Configuração das contas no lançamento (E14-08)");
    expect(configuracoes.map((c) => c.split(" (")[0])).toEqual(["Meta", "GA4"]);
    const secao = passo(/^GA4 e Meta$/);
    for (const item of configuracoes) expect(secao, item).toContain(item);
  });

  it("lists the open clinic items including c-06", () => {
    const linhas = [...plano.matchAll(/^\| (C-\d{2}) \| ([^|]+) \|/gm)].map((m) => ({
      id: m[1]!,
      pendencia: m[2]!.trim(),
    }));
    expect(linhas.map((l) => l.id)).toEqual(
      Array.from({ length: 13 }, (_, i) => `C-${String(i + 1).padStart(2, "0")}`),
    );
    for (const { id, pendencia } of linhas) {
      expect(doc, id).toContain(`- [ ] ${id}: ${pendencia}`);
    }
    const c06 = doc.split("\n").find((l) => l.includes("C-06:"))!;
    expect(c06).toContain("CRFa 5ª Região");
    expect(c06).toContain("Bloqueia o lançamento");
    // As pendências vêm antes do primeiro passo.
    expect(doc.indexOf("C-01:")).toBeLessThan(doc.indexOf("## 1. "));
  });

  it("asks for the ci of the pull request before the merge to main", () => {
    // A CI roda nos pull requests e nos branches, nunca no push à `main`.
    const ci = ler(".github/workflows/ci.yml");
    expect(ci).toMatch(/^on:\s*\n\s*pull_request:\s*\n\s*push:\s*\n\s*branches-ignore: \[main\]/m);
    const deploy = passo(/^Migrations e deploy$/);
    expect(deploy).toMatch(
      /A CI verde no pull request \(ou no branch\) que vai para a `main`, antes do merge/,
    );
    expect(deploy).toMatch(/A CI não roda no push à `main`: ali só roda o deploy\./);
    expect(doc).not.toMatch(/CI da `main`/);
  });

  it("marks every remote step as needing authorization", () => {
    const marca = "**Autorização:** precisa de autorização explícita do responsável";
    for (const p of passos.filter((p) => p.numero <= 8)) {
      expect(p.texto.trimStart().startsWith(marca), `passo ${p.numero}`).toBe(true);
    }
    // A primeira semana só lê; qualquer correção que sair dela também pede autorização.
    expect(passo(/^Primeira semana$/)).toMatch(
      /^\s*\*\*Autorização:\*\*[^\n]*precisa de autorização explícita/,
    );
    // Push na main publica em produção (workflow "Produção").
    expect(ler(".github/workflows/deploy.yml")).toMatch(/push:\s*\n\s*branches: \[main\]/);
    expect(doc).toMatch(/push ou merge na `main` é deploy[^\n]*autorização explícita/i);
    // Aprovar o checklist não autoriza os passos.
    expect(doc).toContain("Aprovar este checklist não autoriza nenhum deles.");
  });
});
