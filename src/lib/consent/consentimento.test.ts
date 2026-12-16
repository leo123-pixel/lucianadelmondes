import { afterEach, describe, expect, it, vi } from "vitest";
import {
  assinarConsentimento,
  CHAVE_CONSENTIMENTO,
  lerConsentimento,
  salvarConsentimento,
} from "./consentimento";

afterEach(() => {
  vi.restoreAllMocks();
  window.localStorage.clear();
});

const agora = new Date("2026-12-16T15:00:00.000Z");

describe("consentimento", () => {
  it("saves the choice with the date", () => {
    const recebidas: unknown[] = [];
    const cancelar = assinarConsentimento((e) => recebidas.push(e));

    salvarConsentimento({ estatistica: true, marketing: false }, agora);

    const guardado = JSON.parse(window.localStorage.getItem("plenitude.cookies") ?? "null");
    expect(guardado).toEqual({
      versao: 1,
      estatistica: true,
      marketing: false,
      data: "2026-12-16T15:00:00.000Z",
    });
    expect(lerConsentimento(agora)).toEqual({
      estatistica: true,
      marketing: false,
      data: "2026-12-16T15:00:00.000Z",
    });
    // Quem assina fica sabendo da escolha nova.
    expect(recebidas).toEqual([
      { estatistica: true, marketing: false, data: "2026-12-16T15:00:00.000Z" },
    ]);

    // Depois de cancelar, não recebe mais.
    cancelar();
    salvarConsentimento({ estatistica: false, marketing: false }, agora);
    expect(recebidas).toHaveLength(1);
  });

  it("reads a choice younger than 12 months", () => {
    salvarConsentimento({ estatistica: false, marketing: true }, new Date("2026-01-01T12:00:00Z"));
    // Quase 12 meses depois, ainda vale.
    expect(lerConsentimento(new Date("2026-12-31T12:00:00Z"))).toEqual({
      estatistica: false,
      marketing: true,
      data: "2026-01-01T12:00:00.000Z",
    });
    expect(lerConsentimento(new Date("2026-01-02T12:00:00Z"))).not.toBeNull();
  });

  it("treats a choice of 12 months or more as no choice", () => {
    salvarConsentimento({ estatistica: true, marketing: true }, new Date("2025-12-16T15:00:00Z"));
    // Exatos 12 meses: sem escolha.
    expect(lerConsentimento(new Date("2026-12-16T15:00:00Z"))).toBeNull();
    expect(lerConsentimento(new Date("2027-06-01T00:00:00Z"))).toBeNull();

    // Ilegível ou sem os campos: sem escolha.
    window.localStorage.setItem(CHAVE_CONSENTIMENTO, "{não é json");
    expect(lerConsentimento(agora)).toBeNull();
    window.localStorage.setItem(CHAVE_CONSENTIMENTO, JSON.stringify({ versao: 1, data: "x" }));
    expect(lerConsentimento(agora)).toBeNull();
    window.localStorage.setItem(
      CHAVE_CONSENTIMENTO,
      JSON.stringify({ versao: 1, estatistica: true, marketing: true, data: "ontem" }),
    );
    expect(lerConsentimento(agora)).toBeNull();
    // Nada guardado: sem escolha.
    window.localStorage.clear();
    expect(lerConsentimento(agora)).toBeNull();
  });

  it("with storage blocked there is no choice and no error", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new DOMException("bloqueado", "SecurityError");
    });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("bloqueado", "SecurityError");
    });
    const recebidas: unknown[] = [];
    const cancelar = assinarConsentimento((e) => recebidas.push(e));

    expect(() => lerConsentimento(agora)).not.toThrow();
    expect(lerConsentimento(agora)).toBeNull();
    expect(() => salvarConsentimento({ estatistica: true, marketing: true }, agora)).not.toThrow();
    // Nada ficou guardado: quem assina recebe "sem escolha", e nenhuma ferramenta liga.
    expect(recebidas).toEqual([null]);
    cancelar();

    // Sem localStorage nenhum (acesso que lança), o mesmo.
    vi.restoreAllMocks();
    vi.spyOn(window, "localStorage", "get").mockImplementation(() => {
      throw new DOMException("bloqueado", "SecurityError");
    });
    expect(lerConsentimento(agora)).toBeNull();
    expect(salvarConsentimento({ estatistica: true, marketing: false }, agora)).toBeNull();
  });
});
