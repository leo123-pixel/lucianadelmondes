import { describe, expect, it } from "vitest";
import { ROTULOS_STATUS, mudancasValidas } from "./status";

const agora = new Date("2027-01-14T15:00:00Z");
const passado = new Date("2027-01-14T13:00:00Z");
const futuro = new Date("2027-01-15T13:00:00Z");

describe("mudancasValidas", () => {
  it("follows the allowed changes for each status", () => {
    expect(mudancasValidas("pendente", passado, agora)).toEqual(["confirmado", "cancelado"]);
    expect(mudancasValidas("confirmado", passado, agora)).toEqual([
      "realizado",
      "faltou",
      "cancelado",
    ]);
    expect(mudancasValidas("realizado", passado, agora)).toEqual(["faltou"]);
    expect(mudancasValidas("faltou", passado, agora)).toEqual(["realizado"]);
    expect(mudancasValidas("cancelado", passado, agora)).toEqual([]);
    expect(mudancasValidas("cancelado", futuro, agora)).toEqual([]);
  });

  it("leaves realizado and faltou out before the start", () => {
    expect(mudancasValidas("pendente", futuro, agora)).toEqual(["confirmado", "cancelado"]);
    expect(mudancasValidas("confirmado", futuro, agora)).toEqual(["cancelado"]);
    expect(mudancasValidas("realizado", futuro, agora)).toEqual([]);
    expect(mudancasValidas("faltou", futuro, agora)).toEqual([]);
    // No instante exato do início, já começou.
    expect(mudancasValidas("confirmado", agora, agora)).toEqual([
      "realizado",
      "faltou",
      "cancelado",
    ]);
    // Um minuto antes, ainda não.
    expect(mudancasValidas("confirmado", new Date(agora.getTime() + 60_000), agora)).toEqual([
      "cancelado",
    ]);
  });
});

describe("ROTULOS_STATUS", () => {
  it("names each status in portuguese", () => {
    expect(ROTULOS_STATUS).toEqual({
      pendente: "Pendente",
      confirmado: "Confirmado",
      realizado: "Realizado",
      faltou: "Faltou",
      cancelado: "Cancelado",
    });
  });
});
