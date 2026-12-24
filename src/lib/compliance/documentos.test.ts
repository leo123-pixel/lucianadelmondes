// @vitest-environment node
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { describe, expect, it } from "vitest";

const GUIA = "docs/guia-da-clinica.md";
const CFFA = "docs/lancamento/checklist-cffa-lgpd.md";
const LANCAMENTO = "docs/lancamento/checklist-lancamento.md";

const ler = (caminho: string) => readFileSync(caminho, "utf8");

/** Os trechos de um documento, um por título de nível `nivel`. */
function secoes(texto: string, nivel: 2 | 3) {
  return texto
    .split(new RegExp(`^${"#".repeat(nivel)} `, "m"))
    .slice(1)
    .map((s) => ({ titulo: s.split("\n")[0]!, corpo: s }));
}

/** A linha de data ou de assinatura existe e está em branco. */
function emBranco(corpo: string, rotulo: string) {
  const linhas = corpo.split("\n").filter((l) => l.trim().startsWith(`${rotulo}:`));
  expect(linhas, rotulo).toHaveLength(1);
  expect(linhas[0]!.trim()).toMatch(new RegExp(`^${rotulo}: _+$`));
}

describe("guia da clinica", () => {
  it("has the seven steps with their images", () => {
    const passos = secoes(ler(GUIA), 2).filter((s) => /^\d\. /.test(s.titulo));
    expect(passos.map((p) => p.titulo)).toEqual([
      "1. Entrar e recuperar a senha",
      "2. Ver e mudar o status de um agendamento",
      "3. Mudar a disponibilidade",
      "4. Bloquear um período",
      "5. Cadastrar um modelo com foto",
      "6. Mostrar e ocultar um modelo",
      "7. Responder um lead",
    ]);
    for (const { titulo, corpo } of passos) {
      const imagens = [...corpo.matchAll(/!\[([^\]]+)\]\(([^)]+)\)/g)];
      expect(imagens, titulo).toHaveLength(1);
      expect(imagens[0]![1]!.length, titulo).toBeGreaterThan(20);
      expect(existsSync(join(dirname(GUIA), imagens[0]![2]!)), titulo).toBe(true);
      expect(corpo, titulo).toMatch(/^1\. /m);
    }
  });
});

describe("checklist cffa", () => {
  it("has every rule of the prd and an empty signature", () => {
    const tabela = (texto: string) => {
      const linhas = texto.slice(texto.indexOf("| Regra | Artigo")).split("\n");
      const fim = linhas.findIndex((l) => !l.startsWith("|"));
      return linhas.slice(2, fim).map((l) => l.split("|").map((c) => c.trim()));
    };
    const doPrd = tabela(ler("docs/PRD.md"));
    const doChecklist = tabela(ler(CFFA));
    expect(doPrd).toHaveLength(9);
    expect(doChecklist.map((c) => [c[1], c[2]])).toEqual(doPrd.map((c) => [c[1], c[2]]));
    for (const [, regra, , como, onde, conferido] of doChecklist) {
      expect(como!.length, regra).toBeGreaterThan(20);
      expect(onde!.length, regra).toBeGreaterThan(5);
      expect(conferido, regra).toBe("[ ]");
    }
    const assinatura = secoes(ler(CFFA), 2).find((s) => s.titulo === "Assinatura")!;
    expect(assinatura.corpo).toContain("Luciana Delmondes, Fonoaudióloga");
    emBranco(assinatura.corpo, "Data");
    emBranco(assinatura.corpo, "Assinatura");
  });
});

describe("checklist de lancamento", () => {
  const texto = ler(LANCAMENTO);
  const itens = secoes(secoes(texto, 2).find((s) => s.titulo === "Passo a passo")!.corpo, 3);

  it("has every item in order with who does it", () => {
    expect(itens.map((i) => i.titulo)).toEqual([
      "1. Banco e código na `main`",
      "2. Contas e segredos de produção",
      "3. Domínio e HTTPS",
      "4. E-mail do domínio",
      "5. E-mail de acesso do Supabase Auth",
      "6. Endereço de redefinição de senha",
      "7. Conta da Luciana",
      "8. Cópia diária do banco",
      "9. Medição",
      "10. Search Console",
      "11. Perfil da Empresa no Google",
      "12. Agendamento real de teste",
      "13. Conferência do site",
    ]);
    for (const { titulo, corpo } of itens) {
      expect(corpo, titulo).toMatch(/^Quem faz: .*(Responsável técnica|Clínica)/m);
      expect(corpo, titulo).toMatch(/^- \[ \] /m);
    }
    const corpoDe = (n: number) => itens[n - 1]!.corpo;
    expect(corpoDe(4)).toMatch(/SPF, DKIM e DMARC/);
    expect(corpoDe(5)).toMatch(/limite de e-mails por hora/);
    expect(corpoDe(9)).toMatch(/histórico do navegador" está desligada/);
    expect(corpoDe(9)).toMatch(/correspondência avançada automática está desligada/);
    expect(corpoDe(12)).toMatch(/cancelamento/);
    expect(corpoDe(13)).toContain("pnpm lancamento:conferir");
  });

  it("puts migration 0028 first and tells how to go back", () => {
    const corpo = itens[0]!.corpo;
    expect(corpo.indexOf("migration 0028")).toBeGreaterThan(-1);
    expect(corpo.indexOf("migration 0028")).toBeLessThan(corpo.indexOf("migrations 0029 a 0033"));
    const volta = secoes(texto, 2).find((s) => s.titulo === "Como voltar à versão anterior")!;
    expect(volta.corpo).toContain("Instant Rollback");
    expect(volta.corpo).toMatch(/O banco não volta junto/);
  });

  it("keeps the two locks unsigned", () => {
    const { corpo } = secoes(texto, 2).find((s) => s.titulo === "Travas do lançamento")!;
    const travas = corpo.split(/^- /m).slice(1);
    expect(travas).toHaveLength(2);
    expect(travas[0]).toMatch(/^\[ \] \*\*Trava 1\. Resposta do CRFa 5ª Região\*\*/);
    expect(travas[1]).toMatch(/^\[ \] \*\*Trava 2\. Aprovação do conteúdo pela Luciana\*\*/);
    // Os artigos não seguram o lançamento (AD-050, 5).
    expect(travas[1]).toMatch(/se atrasarem, o site sai sem eles/);
    emBranco(travas[0]!, "Data da resposta");
    emBranco(travas[1]!, "Data da aprovação");
    for (const trava of travas) emBranco(trava, "Assinatura");
  });
});

describe("documentos", () => {
  it("carry no Dra no secret and no personal data", () => {
    const PROIBIDOS: Array<[string, RegExp]> = [
      ["tratamento de doutora", /\bdra\b|\bdoutora\b/i],
      ["e-mail", /[\w.+-]+@[\w-]+\.\w+/],
      ["telefone", /\(?\d{2}\)?\s?9?\d{4}[-\s]\d{4}/],
      ["CPF", /\d{3}\.\d{3}\.\d{3}-\d{2}/],
      ["chave", /\b(sb_|re_|eyJ|sk_|ghp_)[\w-]{8,}|\b[0-9a-f]{32,}\b/],
      ["valor de variável", /\b[A-Z][A-Z_]{5,}\s*=\s*\S/],
      ["senha escrita", /senha\s*(é|:|=)\s*\S/i],
    ];
    for (const caminho of [GUIA, CFFA, LANCAMENTO]) {
      const texto = ler(caminho);
      expect(texto, caminho).toContain("Fonoaudióloga");
      for (const [nome, regra] of PROIBIDOS)
        expect(texto.match(regra)?.[0], `${nome} em ${caminho}`).toBeUndefined();
    }
  });
});
