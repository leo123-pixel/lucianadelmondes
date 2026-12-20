// @vitest-environment node
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { findFirstPerson } from "@/lib/compliance/first-person";
import { findForbiddenTerms } from "@/lib/compliance/forbidden-terms";

const raiz = path.resolve(__dirname, "../..");
const guia = readFileSync(path.join(raiz, "docs/guia-do-painel.md"), "utf8");

/** Os arquivos de um diretório, recursivo. */
function arquivos(dir: string): string[] {
  return readdirSync(dir).flatMap((nome) => {
    const caminho = path.join(dir, nome);
    return statSync(caminho).isDirectory() ? arquivos(caminho) : [caminho];
  });
}

/** As seções `## ` do guia, com o texto de cada uma. */
const secoes = new Map(
  guia
    .split(/^## /m)
    .slice(1)
    .map((bloco) => {
      const [titulo, ...resto] = bloco.split("\n");
      return [titulo!.trim(), resto.join("\n")] as const;
    }),
);

/** As rotas do painel: cada `page.tsx` de `src/app/admin`, sem os grupos `(…)`. */
const ROTAS = arquivos(path.join(raiz, "src/app/admin"))
  .filter((a) => a.endsWith("page.tsx"))
  .map((a) =>
    `/${path.relative(path.join(raiz, "src/app"), path.dirname(a))}`
      .split("/")
      .filter((p) => !/^\(.*\)$/.test(p))
      .join("/"),
  )
  .sort();

/**
 * A seção do guia que cobre cada página do painel (QA-05, AC 1). `/admin` leva à agenda;
 * vitrine e leads ainda só têm o título.
 */
const SECAO_DA_ROTA: Record<string, string> = {
  "/admin": "Lista de agendamentos",
  "/admin/login": "Entrar",
  "/admin/recuperar-senha": "Recuperar a senha",
  "/admin/redefinir-senha": "Recuperar a senha",
  "/admin/agenda": "Lista de agendamentos",
  "/admin/agenda/disponibilidade": "Regras de disponibilidade",
  "/admin/agenda/bloqueios": "Bloqueios",
  "/admin/vitrine": "O que ainda não está no painel",
  "/admin/leads": "O que ainda não está no painel",
};

/** O texto do código do painel, sem comentários e sem os testes. */
const codigoDoPainel = ["src/components/admin", "src/app/admin"]
  .flatMap((dir) => arquivos(path.join(raiz, dir)))
  .filter((a) => /\.tsx?$/.test(a) && !/\.test\.tsx?$/.test(a))
  .map((a) =>
    readFileSync(a, "utf8")
      .replace(/\/\*[\s\S]*?\*\//g, "")
      .replace(/(^|[^:])\/\/.*$/gm, "$1"),
  )
  .join("\n");

/**
 * Os textos inteiros da tela no código do painel: cada literal de string ("…", '…' ou `…`
 * sem `${}`) e cada texto de JSX entre `>` e `<`, sem as pontas e com os espaços juntos.
 * Um rótulo do guia precisa ser igual a um deles, não só parte de um texto maior.
 */
const textosDoPainel = new Set(
  [
    ...[...codigoDoPainel.matchAll(/"((?:[^"\\\n]|\\.)*)"/g)].map((m) => m[1]!),
    ...[...codigoDoPainel.matchAll(/'((?:[^'\\\n]|\\.)*)'/g)].map((m) => m[1]!),
    ...[...codigoDoPainel.matchAll(/`([^`$]*)`/g)].map((m) => m[1]!),
    ...[...codigoDoPainel.matchAll(/>([^<>{}]+)</g)].map((m) => m[1]!),
  ].map((t) => t.replace(/\s+/g, " ").trim()),
);

/** Os textos entre aspas do guia: os rótulos da tela. */
const rotulos = [...guia.matchAll(/"([^"]+)"/g)].map((m) => m[1]!);

/** O guia sem os rótulos entre aspas e sem os endereços em código. */
const prosa = guia.replace(/"[^"]+"/g, "").replace(/`[^`]+`/g, "");

describe("guia", () => {
  it("has a section for each panel page", () => {
    expect(ROTAS.length).toBeGreaterThan(0);
    for (const titulo of [
      "Entrar",
      "Recuperar a senha",
      "Sair",
      "Lista de agendamentos",
      "Mudar o status",
      "Regras de disponibilidade",
      "Bloqueios",
    ]) {
      expect(secoes.has(titulo), titulo).toBe(true);
      expect(secoes.get(titulo)!.trim().length, titulo).toBeGreaterThan(100);
    }
    for (const rota of ROTAS) {
      const titulo = SECAO_DA_ROTA[rota];
      expect(titulo, `${rota} sem seção no guia`).toBeDefined();
      expect(secoes.has(titulo!), rota).toBe(true);
      if (rota !== "/admin") expect(guia, rota).toContain(rota);
    }
    // Mudar o status e sair são ações do painel, não páginas: os botões estão na seção.
    expect(secoes.get("Mudar o status")).toContain('"Salvar status"');
    expect(secoes.get("Sair")).toContain('"Sair"');
  });

  it("speaks as nos and not in the first person singular", () => {
    expect(findFirstPerson(prosa)).toBeNull();
    const nos = prosa.match(/(?<!\p{L})(?:nós|nosso|nossa|\p{L}+(?:amos|emos|imos))(?!\p{L})/giu);
    expect(nos?.length ?? 0).toBeGreaterThanOrEqual(10);
  });

  it("says how long the session lasts and what happens when it expires", () => {
    const sessao = secoes.get("Sessão") ?? "";
    // Os prazos do E7, em `src/lib/admin/sessao.ts`.
    const codigo = readFileSync(path.join(raiz, "src/lib/admin/sessao.ts"), "utf8");
    expect(codigo).toContain("INATIVIDADE_MS = 2 * 60 * 60_000");
    expect(codigo).toContain("DURACAO_MAXIMA_MS = 12 * 60 * 60_000");
    expect(sessao).toMatch(/12 horas depois de entrar/);
    expect(sessao).toMatch(/2 horas sem uso/);
    expect(sessao).toMatch(/expira/);
    expect(sessao).toMatch(/tela de login/);
    expect(sessao).toMatch(/não é gravado/);
  });

  it("says vitrine leads and blog are not in the panel and leads arrive by email", () => {
    const fora = secoes.get("O que ainda não está no painel") ?? "";
    expect(fora).toMatch(/A vitrine, os leads e o blog ainda não estão no painel/);
    expect(fora).toMatch(/leads[^.]*chegam por e-mail/);
  });

  it("says the reminder goes on the eve at 10 h for confirmed bookings", () => {
    const lista = secoes.get("Lista de agendamentos") ?? "";
    // O lembrete do E6 (AD-034): cron às 14:00 UTC, 10:00 de Campo Grande, para os
    // agendamentos confirmados do dia seguinte.
    const vercel = JSON.parse(readFileSync(path.join(raiz, "vercel.json"), "utf8")) as {
      crons: { path: string; schedule: string }[];
    };
    expect(vercel.crons).toContainEqual({ path: "/api/cron/lembretes", schedule: "0 14 * * *" });
    const lembretes = readFileSync(path.join(raiz, "src/lib/notifications/lembretes.ts"), "utf8");
    expect(lembretes).toContain("addDays(localDate(now), 1)");
    const sql = readFileSync(path.join(raiz, "supabase/migrations/0021_notificacoes.sql"), "utf8");
    expect(sql).toContain("a.status = 'confirmado'");
    expect(lista).toMatch(/Na véspera do atendimento, às 10 h de Campo Grande/);
    expect(lista).toMatch(/agendamento confirmado recebe um lembrete por e-mail/);
    expect(guia).not.toMatch(/24 horas antes/);
  });

  it("every quoted label appears in the panel code", () => {
    expect(rotulos.length).toBeGreaterThan(30);
    for (const rotulo of rotulos) {
      expect(textosDoPainel.has(rotulo), rotulo).toBe(true);
    }
  });

  it("has no forbidden term", () => {
    expect(findForbiddenTerms(guia)).toEqual([]);
    expect(guia).not.toMatch(/\bDra\b/);
  });
});
