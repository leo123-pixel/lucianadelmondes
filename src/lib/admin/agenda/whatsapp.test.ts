import { describe, expect, it } from "vitest";
import { linkWhatsapp, mascararWhatsapp } from "./whatsapp";

describe("mascararWhatsapp", () => {
  it("shows only the area code and the first digit", () => {
    expect(mascararWhatsapp("67991272015")).toBe("(67) 9 ····-····");
    // Gravado com o código do país e sinais: mesmo resultado.
    expect(mascararWhatsapp("+55 (67) 99127-2015")).toBe("(67) 9 ····-····");
    expect(mascararWhatsapp("5511987654321")).toBe("(11) 9 ····-····");
    // Número de 10 dígitos: o primeiro e o resto escondido.
    expect(mascararWhatsapp("6733019858")).toBe("(67) 3 ···-····");
    // Nenhum outro dígito do número aparece.
    expect(mascararWhatsapp("67991272015")).not.toMatch(/1272|2015|9127/);
  });
});

describe("linkWhatsapp", () => {
  it("builds the wa.me link with the full number", () => {
    expect(linkWhatsapp("67991272015")).toBe("https://wa.me/5567991272015");
    expect(linkWhatsapp("+55 (67) 99127-2015")).toBe("https://wa.me/5567991272015");
    expect(linkWhatsapp("6733019858")).toBe("https://wa.me/556733019858");
  });
});
