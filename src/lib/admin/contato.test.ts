import { describe, expect, it } from "vitest";
import { conversa, mascarar, mascararComFinal } from "./contato";

describe("mascarar", () => {
  it("shows only the area code and the first digit", () => {
    expect(mascarar("67991272015")).toBe("(67) 9 ····-····");
    expect(mascarar("6733019858")).toBe("(67) 3 ···-····");
    expect(mascarar("5567991272015")).toBe("(67) 9 ····-····");
  });
});

describe("mascararComFinal", () => {
  it("shows the area code the first and the last four digits", () => {
    expect(mascararComFinal("67991271234")).toBe("(67) 9····-1234");
    expect(mascararComFinal("6733019858")).toBe("(67) 3···-9858");
  });
});

describe("conversa", () => {
  it("opens the full number with the country code", () => {
    expect(conversa("67991272015")).toBe("https://wa.me/5567991272015");
    // DDD 55 (RS) não é o código do país.
    expect(conversa("55991272015")).toBe("https://wa.me/5555991272015");
    expect(conversa("+5567991272015")).toBe("https://wa.me/5567991272015");
  });
});
