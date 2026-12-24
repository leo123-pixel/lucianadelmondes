import { describe, expect, it } from "vitest";
import { mudancasValidas, podeMudar } from "./status";

const AGORA = new Date("2026-12-22T15:00:00Z");
const ONTEM = "2026-12-21T15:00:00Z";
const AMANHA = "2026-12-23T15:00:00Z";

describe("mudancasValidas", () => {
  it("offers only the valid changes of each status", () => {
    expect(mudancasValidas("pendente", ONTEM, AGORA)).toEqual(["confirmado", "cancelado"]);
    expect(mudancasValidas("confirmado", ONTEM, AGORA)).toEqual([
      "realizado",
      "faltou",
      "cancelado",
    ]);
    expect(mudancasValidas("realizado", ONTEM, AGORA)).toEqual(["faltou"]);
    expect(mudancasValidas("faltou", ONTEM, AGORA)).toEqual(["realizado"]);
    expect(mudancasValidas("cancelado", ONTEM, AGORA)).toEqual([]);
  });

  it("leaves realizado and faltou out before the start", () => {
    expect(mudancasValidas("confirmado", AMANHA, AGORA)).toEqual(["cancelado"]);
    expect(mudancasValidas("pendente", AMANHA, AGORA)).toEqual(["confirmado", "cancelado"]);
    expect(podeMudar("confirmado", "realizado", AMANHA, AGORA)).toBe(false);
    // No instante do início já vale; um milissegundo antes, não.
    const inicio = AGORA.toISOString();
    expect(podeMudar("confirmado", "faltou", inicio, AGORA)).toBe(true);
    expect(podeMudar("confirmado", "faltou", inicio, new Date(AGORA.getTime() - 1))).toBe(false);
  });
});
