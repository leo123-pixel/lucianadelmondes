// @vitest-environment node
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { findForbiddenTerms } from "@/lib/compliance/forbidden-terms";

const raiz = path.resolve(__dirname, "../..");
const ler = (arquivo: string) => readFileSync(path.join(raiz, arquivo), "utf8");

const doc = ler("docs/checklist-cffa-lgpd.md");
const claude = ler("CLAUDE.md");

/** Os itens do checklist: linhas `- [ ] **<ID>. ...`, com o ID e a linha inteira. */
const itens = doc
  .split("\n")
  .filter((l) => l.startsWith("- [ ] **"))
  .map((linha) => ({ id: /^- \[ \] \*\*([A-Za-z]+-\d+)\./.exec(linha)?.[1] ?? "", linha }));

/** As linhas da seção `## <titulo>` do CLAUDE.md que são itens de lista. */
function itensDaSecao(texto: string, titulo: string) {
  const inicio = texto.indexOf(`## ${titulo}`);
  const fim = texto.indexOf("\n## ", inicio + 1);
  return texto
    .slice(inicio, fim < 0 ? undefined : fim)
    .split("\n")
    .filter((l) => l.startsWith("- "));
}

/**
 * Cada regra de conformidade do `CLAUDE.md` e de LGPD do PRD (QA-04, AC 1), com o trecho que a
 * identifica na regra de origem e no item do checklist.
 */
const REGRAS_DO_CLAUDE = [
  { id: "CFFa-1", trecho: '"grátis"' },
  { id: "CFFa-2", trecho: '"Dra."' },
  { id: "CFFa-3", trecho: "preço" },
  { id: "CFFa-4", trecho: '"Especialista em Audiologia"' },
  { id: "CFFa-5", trecho: "CNPJ 66.299.768/0001-16" },
  {
    id: "CFFa-6",
    trecho:
      "A indicação do aparelho depende da avaliação auditiva e da adaptação com a fonoaudióloga.",
  },
  { id: "CFFa-7", trecho: "autorização registrada" },
  { id: "CFFa-8", trecho: "src/lib/compliance/forbidden-terms.ts" },
];

const REGRAS_DE_LGPD = [
  { id: "LGPD-1", trecho: "cookies" },
  { id: "LGPD-2", trecho: "privacidade" },
  { id: "LGPD-3", trecho: "dado clínico" },
  { id: "LGPD-4", trecho: "WhatsApp mascarado" },
  { id: "LGPD-5", trecho: "prazo" },
  { id: "LGPD-6", trecho: "aceite" },
  { id: "LGPD-7", trecho: "só com o necessário" },
  { id: "LGPD-8", trecho: "login da clínica" },
  { id: "LGPD-9", trecho: "exclusão" },
];

/** O trecho que nomeia os termos proibidos, entre as marcas do próprio checklist. */
const INICIO_DA_LISTA = "<!-- lista-de-termos-proibidos:inicio -->";
const FIM_DA_LISTA = "<!-- lista-de-termos-proibidos:fim -->";

describe("checklist", () => {
  it("has an item for each compliance and lgpd rule", () => {
    // Cada regra da seção de conformidade do CLAUDE.md tem o seu trecho no checklist.
    const conformidade = itensDaSecao(claude, "Conformidade CFFa (inegociável)");
    expect(conformidade.length).toBeGreaterThan(0);
    for (const regra of conformidade) {
      const cobre = REGRAS_DO_CLAUDE.some((r) => regra.includes(r.trecho.replaceAll('"', "")));
      expect(cobre, regra).toBe(true);
    }
    // O catálogo sem preço vem da seção técnica do CLAUDE.md.
    expect(claude).toContain("`hearing_aid_models` não tem coluna de preço");
    // As regras de LGPD do PRD e do spec (QA-04, AC 1).
    const prd = ler("docs/PRD.md");
    for (const trecho of [
      "banner de cookies",
      "nenhum dado de saúde",
      "aceite explícito",
      "formulários só com o necessário",
      "acesso restrito ao login da clínica",
      "exclusão a pedido",
    ]) {
      expect(prd, trecho).toContain(trecho);
    }

    for (const { id, trecho } of [...REGRAS_DO_CLAUDE, ...REGRAS_DE_LGPD]) {
      const item = itens.filter((i) => i.id === id);
      expect(item, id).toHaveLength(1);
      expect(item[0]!.linha, id).toContain(trecho);
    }
    expect(itens.map((i) => i.id)).toEqual([
      ...REGRAS_DO_CLAUDE.map((r) => r.id),
      ...REGRAS_DE_LGPD.map((r) => r.id),
    ]);
  });

  it("every item cites a test file that exists", () => {
    expect(itens.length).toBeGreaterThan(0);
    for (const { id, linha } of itens) {
      const prova = linha.split("Prova:")[1];
      expect(prova, id).toBeDefined();
      const arquivos = [...prova!.matchAll(/`([^`]+)`/g)].map((m) => m[1]!);
      expect(arquivos.length, id).toBeGreaterThan(0);
      for (const arquivo of arquivos) {
        expect(arquivo, `${id} ${arquivo}`).toMatch(/(\.test\.(ts|tsx|sql)|\.spec\.ts)$/);
        expect(existsSync(path.join(raiz, arquivo)), `${id} ${arquivo}`).toBe(true);
      }
      // O nome do teste citado entre aspas existe no arquivo citado.
      for (const nome of [...prova!.matchAll(/"([^"]+)"/g)].map((m) => m[1]!)) {
        const algum = arquivos.some((a) => ler(a).includes(nome));
        expect(algum, `${id} "${nome}"`).toBe(true);
      }
    }
  });

  it("ends with blank name date and signature fields", () => {
    const linhas = doc.trimEnd().split("\n");
    expect(linhas.slice(-3)).toEqual(["| Nome | |", "| Data | |", "| Assinatura | |"]);
    expect(doc).toContain("## Assinatura da responsável técnica");
    expect(doc.lastIndexOf("## ")).toBe(doc.indexOf("## Assinatura da responsável técnica"));
  });

  it("has no forbidden term outside the forbidden list", () => {
    const inicio = doc.indexOf(INICIO_DA_LISTA);
    const fim = doc.indexOf(FIM_DA_LISTA);
    expect(inicio).toBeGreaterThan(0);
    expect(fim).toBeGreaterThan(inicio);
    const fora = doc.slice(0, inicio) + doc.slice(fim + FIM_DA_LISTA.length);
    expect(findForbiddenTerms(fora)).toEqual([]);
    expect(fora).not.toMatch(/\bDra\b/);
    // A lista existe para nomear os termos: dentro dela, eles aparecem.
    expect(findForbiddenTerms(doc.slice(inicio, fim)).length).toBeGreaterThan(0);
  });
});
