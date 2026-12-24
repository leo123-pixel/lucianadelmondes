import { afterEach, describe, expect, it, vi } from "vitest";
import { CHAVE_CONSENTIMENTO, lerConsentimento } from "./consentimento";
import { COOKIES_SCRIPT } from "./script";

const AGORA = new Date("2026-12-23T12:00:00Z");
const escolha = { versao: 1, estatistica: true, marketing: false, data: "2026-12-01T12:00:00Z" };

const CASOS: Array<[string, string | null, "com" | "sem"]> = [
  ["sem nada guardado", null, "sem"],
  ["escolha recente", JSON.stringify(escolha), "com"],
  ["só os necessários", JSON.stringify({ ...escolha, estatistica: false }), "com"],
  ["um dia antes de vencer", JSON.stringify({ ...escolha, data: "2025-12-24T12:00:00Z" }), "com"],
  [
    "vence nesta hora",
    JSON.stringify({ ...escolha, data: AGORA.toISOString().replace("2026", "2025") }),
    "sem",
  ],
  ["mais de 12 meses", JSON.stringify({ ...escolha, data: "2025-11-01T12:00:00Z" }), "sem"],
  ["outra versão", JSON.stringify({ ...escolha, versao: 2 }), "sem"],
  ["sem estatística", JSON.stringify({ ...escolha, estatistica: undefined }), "sem"],
  ["marketing que não é sim nem não", JSON.stringify({ ...escolha, marketing: "sim" }), "sem"],
  ["data ilegível", JSON.stringify({ ...escolha, data: "ontem" }), "sem"],
  ["data em número", JSON.stringify({ ...escolha, data: AGORA.getTime() }), "sem"],
  ["texto quebrado", "{versao", "sem"],
  ["nulo", "null", "sem"],
  ["número", "1", "sem"],
];

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  localStorage.clear();
  delete document.documentElement.dataset.cookies;
});

const rodar = () => {
  new Function(COOKIES_SCRIPT)();
  return document.documentElement.dataset.cookies ?? "com";
};

describe("script de cookies", () => {
  it("agrees with lerConsentimento in every case", () => {
    vi.useFakeTimers({ now: AGORA });
    for (const [nome, guardado, esperado] of CASOS) {
      delete document.documentElement.dataset.cookies;
      if (guardado === null) localStorage.removeItem(CHAVE_CONSENTIMENTO);
      else localStorage.setItem(CHAVE_CONSENTIMENTO, guardado);
      expect(rodar(), nome).toBe(esperado);
      expect(lerConsentimento() ? "com" : "sem", nome).toBe(esperado);
    }
  });

  it("asks again when the storage is blocked", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("bloqueado");
    });
    expect(rodar()).toBe("sem");
    expect(lerConsentimento()).toBeNull();
  });
});
