import { describe, expect, it } from "vitest";
import { BOOKING_MESSAGES, validatePatient } from "./validate";

const valid = {
  name: "  Maria   Souza ",
  whatsapp: "(67) 99127-2015",
  email: " maria@exemplo.com.br ",
  consent: true,
};

describe("booking validate", () => {
  it("accepts valid data and normalizes it", () => {
    expect(validatePatient(valid)).toEqual({
      ok: true,
      data: { name: "Maria Souza", whatsapp: "67991272015", email: "maria@exemplo.com.br" },
    });
    expect(validatePatient({ ...valid, whatsapp: "+55 67 3325-0000" })).toMatchObject({
      ok: true,
      data: { whatsapp: "6733250000" },
    });
  });

  it("gives a message for each wrong field", () => {
    expect(validatePatient({ name: "M", whatsapp: "123", email: "maria", consent: false })).toEqual(
      {
        ok: false,
        errors: {
          name: "Informe seu nome, com 2 a 80 caracteres.",
          whatsapp: "Informe o WhatsApp com DDD, com 10 ou 11 números.",
          email: "Informe um e-mail válido, para receber a confirmação.",
          consent: "Para agendar, aceite a política de privacidade.",
        },
      },
    );
    // Cada campo sozinho dá só a sua mensagem.
    expect(validatePatient({ ...valid, name: "x".repeat(81) })).toEqual({
      ok: false,
      errors: { name: BOOKING_MESSAGES.name },
    });
    expect(validatePatient({ ...valid, whatsapp: "(20) 99127-2015" })).toEqual({
      ok: false,
      errors: { whatsapp: BOOKING_MESSAGES.whatsapp },
    });
    expect(validatePatient({ ...valid, email: "" })).toEqual({
      ok: false,
      errors: { email: BOOKING_MESSAGES.email },
    });
    expect(validatePatient({ ...valid, email: `${"a".repeat(250)}@x.com` })).toEqual({
      ok: false,
      errors: { email: BOOKING_MESSAGES.email },
    });
    expect(validatePatient({ ...valid, consent: false })).toEqual({
      ok: false,
      errors: { consent: BOOKING_MESSAGES.consent },
    });
  });
});
