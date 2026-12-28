import { describe, expect, it } from "vitest";
import { trechosProibidos } from "./termos";

const marcado = (texto: string) =>
  trechosProibidos(texto)
    ?.map((t) => (t.proibido ? `[${t.texto}]` : t.texto))
    .join("") ?? null;

describe("trechosProibidos", () => {
  it("marks each forbidden term as it was typed", () => {
    expect(marcado("Faça um Teste Grátis com desconto hoje")).toBe(
      "Faça um [Teste Grátis] com [desconto] hoje",
    );
    expect(marcado("R$ 100")).toBe("[R$] 100");
  });

  it("shows only what is around the terms of a long text", () => {
    expect(marcado(`${"a".repeat(60)} promoção ${"b".repeat(60)}`)).toBe(
      `…${"a".repeat(39)} [promoção] ${"b".repeat(39)}…`,
    );
  });

  it("returns null for an allowed text", () => {
    expect(trechosProibidos("Promoção da saúde auditiva")).toBeNull();
  });
});
