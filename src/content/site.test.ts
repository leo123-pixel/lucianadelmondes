import { describe, expect, it } from "vitest";
import { findForbiddenTerms } from "@/lib/compliance/forbidden-terms";
import { SITE, phoneHref } from "./site";

describe("site content", () => {
  it("holds the PRD data with the CFFa flags off", () => {
    expect(SITE.clinic_name).toBe("Plenitude Centro Auditivo");
    expect(SITE.cnpj).toBe("66.299.768/0001-16");
    expect(SITE.responsible_name).toBe("Luciana Delmondes");
    expect(SITE.responsible_title).toBe("Fonoaudióloga");
    expect(SITE.phone_mobile).toBe("(67) 99127-2015");
    expect(SITE.phone_landline).toBe("(67) 3301-9858");
    expect(SITE.whatsapp).toBe("5567991272015");
    expect(phoneHref(SITE.phone_landline)).toBe("tel:+556733019858");
    expect(phoneHref(SITE.phone_mobile)).toBe("tel:+5567991272015");

    expect(SITE.show_crfa).toBe(false);
    expect(SITE.show_specialist_title).toBe(false);
    expect(SITE.crfa).toBeNull();

    // Nenhum campo de texto traz termo proibido (inclui "Dra.").
    for (const value of Object.values(SITE)) {
      if (typeof value === "string") expect(findForbiddenTerms(value), value).toEqual([]);
    }
  });
});
