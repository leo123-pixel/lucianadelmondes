import { describe, expect, it } from "vitest";
import { LEAD_MESSAGES, validateLead, whatsappDigits } from "./validate";

const valid = { name: "Maria Aparecida", whatsapp: "(67) 99999-1234", consent: true };

describe("lead validation", () => {
  it("accepts a valid lead and keeps the whatsapp in digits", () => {
    expect(validateLead(valid)).toEqual({
      ok: true,
      data: { name: "Maria Aparecida", whatsapp: "67999991234" },
    });
    // Fixo com 10 dígitos e nome com espaços sobrando.
    expect(
      validateLead({ name: "  Jo   Silva ", whatsapp: "67 3321-4567", consent: true }),
    ).toEqual({
      ok: true,
      data: { name: "Jo Silva", whatsapp: "6733214567" },
    });
  });

  it("rejects bad names and whatsapp numbers by field", () => {
    const errorsOf = (over: Partial<typeof valid>) => {
      const result = validateLead({ ...valid, ...over });
      return result.ok ? {} : result.errors;
    };
    // Nome: 1 caractere, só espaços e 81 caracteres ficam de fora; 2 e 80 passam.
    expect(errorsOf({ name: "A" })).toEqual({ name: LEAD_MESSAGES.name });
    expect(errorsOf({ name: "   " })).toEqual({ name: LEAD_MESSAGES.name });
    expect(errorsOf({ name: "a".repeat(81) })).toEqual({ name: LEAD_MESSAGES.name });
    expect(errorsOf({ name: "Jo" })).toEqual({});
    expect(errorsOf({ name: "a".repeat(80) })).toEqual({});
    // WhatsApp: 9 e 12 dígitos, DDD que não existe (20, 01) e letras ficam de fora.
    expect(errorsOf({ whatsapp: "679999912" })).toEqual({ whatsapp: LEAD_MESSAGES.whatsapp });
    expect(errorsOf({ whatsapp: "679999912345" })).toEqual({ whatsapp: LEAD_MESSAGES.whatsapp });
    expect(errorsOf({ whatsapp: "20999991234" })).toEqual({ whatsapp: LEAD_MESSAGES.whatsapp });
    expect(errorsOf({ whatsapp: "01999991234" })).toEqual({ whatsapp: LEAD_MESSAGES.whatsapp });
    expect(errorsOf({ whatsapp: "telefone" })).toEqual({ whatsapp: LEAD_MESSAGES.whatsapp });
    // Os dois campos errados de uma vez: um erro em cada.
    expect(errorsOf({ name: "", whatsapp: "" })).toEqual({
      name: LEAD_MESSAGES.name,
      whatsapp: LEAD_MESSAGES.whatsapp,
    });
  });

  it("requires the consent", () => {
    expect(validateLead({ ...valid, consent: false })).toEqual({
      ok: false,
      errors: { consent: "Para enviar, aceite a política de privacidade." },
    });
  });

  it("drops a leading +55 country code", () => {
    expect(whatsappDigits("+55 (67) 99999-1234")).toBe("67999991234");
    expect(whatsappDigits("55 67 3321-4567")).toBe("6733214567");
    // DDD 55 (RS) com 11 dígitos continua inteiro.
    expect(whatsappDigits("55 99999-1234")).toBe("55999991234");
  });
});
