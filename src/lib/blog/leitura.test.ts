import { describe, expect, it } from "vitest";
import { dataPorExtenso, minutosDeLeitura } from "./leitura";

/** `n` palavras, cada uma num parágrafo com ênfase: as tags não contam como palavras. */
function html(n: number): string {
  return Array.from({ length: n }, (_, i) => `<p><strong>palavra${i}</strong></p>`).join("");
}

describe("blog leitura", () => {
  it("keeps the reading time of the field when it is filled", () => {
    expect(minutosDeLeitura(5, html(1000))).toBe(5);
    expect(minutosDeLeitura(1, html(401))).toBe(1);
  });

  it("counts words over 200 rounded up and at least 1", () => {
    expect(minutosDeLeitura(null, html(0))).toBe(1);
    expect(minutosDeLeitura(null, "")).toBe(1);
    expect(minutosDeLeitura(null, html(1))).toBe(1);
    expect(minutosDeLeitura(null, html(200))).toBe(1);
    expect(minutosDeLeitura(null, html(201))).toBe(2);
    expect(minutosDeLeitura(null, html(401))).toBe(3);
  });

  it("writes the date out in the campo grande time zone", () => {
    // 02:30 em UTC no dia 16 ainda é a noite do dia 15 em Campo Grande (UTC-4).
    expect(dataPorExtenso("2026-12-16T02:30:00Z")).toBe("15 de dezembro de 2026");
    expect(dataPorExtenso("2026-12-16T04:00:00Z")).toBe("16 de dezembro de 2026");
  });
});
