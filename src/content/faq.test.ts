import { describe, expect, it } from "vitest";
import { findForbiddenTerms } from "@/lib/compliance/forbidden-terms";
import { FAQ, FAQ_AVALIACAO, FAQ_HOME } from "./faq";

const texto = (item: { pergunta: string; resposta: string }) => `${item.pergunta} ${item.resposta}`;

describe("faq", () => {
  it("has between 10 and 14 questions covering complaints and hearing aids", () => {
    expect(FAQ.length).toBeGreaterThanOrEqual(10);
    expect(FAQ.length).toBeLessThanOrEqual(14);
    // Queixas reais: dificuldade de entender, TV alta, zumbido.
    const queixas = FAQ.filter((q) => q.tema === "queixa");
    expect(queixas.length).toBeGreaterThanOrEqual(2);
    expect(queixas.map(texto).join(" ")).toMatch(/zumbido/i);
    // Aparelhos: vida útil, bateria, garantia, adaptação (PG-09 AC1).
    const aparelhos = FAQ.filter((q) => q.tema === "aparelho").map((q) => q.pergunta);
    for (const assunto of [/dura/i, /pilha|bateria/i, /garantia/i, /adapta/i]) {
      expect(aparelhos.some((p) => assunto.test(p))).toBe(true);
    }
    // Ids únicos, nada proibido pelo CFFa.
    expect(new Set(FAQ.map((q) => q.id)).size).toBe(FAQ.length);
    for (const item of FAQ) expect(findForbiddenTerms(texto(item))).toEqual([]);
  });

  it("home shows the five questions of the capture in order", () => {
    expect(FAQ_HOME.map((q) => q.pergunta)).toEqual([
      "Como sei se preciso fazer uma avaliação auditiva?",
      "Quanto tempo leva o exame?",
      "Fazer o exame significa que vou precisar de aparelho?",
      "Zumbido tem relação com perda auditiva?",
      "Você atende por teleconsulta?",
    ]);
    expect(FAQ_HOME[0]?.resposta).toBe(
      "Se você pede para repetirem, aumenta o volume da TV ou se cansa em conversas em grupo, vale investigar. Quem costuma notar primeiro é a família.",
    );
  });

  it("evaluation page has four questions of its own", () => {
    expect(FAQ_AVALIACAO).toHaveLength(4);
    for (const q of FAQ_AVALIACAO) expect(FAQ_HOME).not.toContain(q);
  });

  it("warranty answer has no value and points to the clinic", () => {
    const garantia = FAQ.find((q) => /garantia/i.test(q.pergunta));
    expect(garantia).toBeDefined();
    const resposta = garantia!.resposta;
    // Termos gerais: nenhum número (prazo, valor), nenhuma condição de pagamento.
    expect(resposta).not.toMatch(/\d/);
    expect(resposta).not.toMatch(/R\$|parcel|pagamento|preço|valor/i);
    // Os detalhes ficam com o atendimento da clínica.
    expect(resposta).toMatch(/atendimento/i);
  });
});
