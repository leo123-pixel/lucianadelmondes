import { describe, expect, it } from "vitest";
import { FAQ } from "@/content/faq";
import { SITE, type PublicSettings } from "@/content/site";
import { findForbiddenTerms } from "@/lib/compliance/forbidden-terms";
import { clinicaSchema, duvidasSchema, fundadoraSchema } from "./schema";

const BASE = "https://www.exemplo.com.br/";

/** Settings diferentes do content/site.ts, para provar que o schema lê os dados dados. */
const SETTINGS: PublicSettings = {
  ...SITE,
  phone_mobile: "(67) 98888-1111",
  phone_landline: "(67) 3222-3333",
  email: "ola@exemplo.com.br",
  address_street: "Avenida Afonso Pena",
  address_number: "1000",
  address_district: "Centro",
  address_city: "Campo Grande",
  address_state: "MS",
  address_zip: "79002-000",
};

type Nodo = Record<string, unknown>;

describe("clinicaSchema", () => {
  it("builds the medical business from settings with the founder", () => {
    const s = clinicaSchema(SETTINGS, BASE) as Nodo;
    expect(s).toMatchObject({
      "@context": "https://schema.org",
      "@type": "MedicalBusiness",
      name: "Plenitude Centro Auditivo",
      url: "https://www.exemplo.com.br/",
      telephone: ["(67) 98888-1111", "(67) 3222-3333"],
      email: "ola@exemplo.com.br",
      address: {
        "@type": "PostalAddress",
        streetAddress: "Avenida Afonso Pena, 1000, Centro",
        addressLocality: "Campo Grande",
        addressRegion: "MS",
        postalCode: "79002-000",
        addressCountry: "BR",
      },
      image: "https://www.exemplo.com.br/brand/logo-plenitude.png",
    });
    // O founder aponta para a Person de /a-clinica.
    const fundadora = fundadoraSchema(BASE) as Nodo;
    expect(s.founder).toEqual({
      "@type": "Person",
      "@id": fundadora["@id"],
      name: "Luciana Delmondes",
    });
    expect(fundadora["@id"]).toMatch(/^https:\/\/www\.exemplo\.com\.br\//);
  });

  it("leaves out opening hours while settings has none and never sets geo", () => {
    const s = clinicaSchema({ ...SETTINGS, opening_hours: [] }, BASE) as Nodo;
    expect(s).not.toHaveProperty("openingHoursSpecification");
    expect(s).not.toHaveProperty("openingHours");
    expect(s).not.toHaveProperty("geo");
  });
});

describe("fundadoraSchema", () => {
  it("builds the person Luciana Delmondes Fonoaudiologa (Fonoaudióloga)", () => {
    const p = fundadoraSchema(BASE) as Nodo;
    expect(p).toMatchObject({
      "@context": "https://schema.org",
      "@type": "Person",
      name: "Luciana Delmondes",
      jobTitle: "Fonoaudióloga",
    });
    const clinica = clinicaSchema(SETTINGS, BASE) as Nodo;
    expect(p.worksFor).toMatchObject({ "@type": "MedicalBusiness", "@id": clinica["@id"] });
  });
});

describe("duvidasSchema", () => {
  it("lists every question and answer of the faq", () => {
    const f = duvidasSchema(FAQ) as { "@type": string; mainEntity: Nodo[] };
    expect(f["@type"]).toBe("FAQPage");
    expect(f.mainEntity).toEqual(
      FAQ.map((q) => ({
        "@type": "Question",
        name: q.pergunta,
        acceptedAnswer: { "@type": "Answer", text: q.resposta },
      })),
    );
    expect(f.mainEntity.length).toBe(FAQ.length);
  });
});

describe("schema", () => {
  it("carries no price offer Dra or forbidden term", () => {
    for (const dados of [
      clinicaSchema(SITE, BASE),
      clinicaSchema(SETTINGS, BASE),
      fundadoraSchema(BASE),
      duvidasSchema(FAQ),
    ]) {
      const texto = JSON.stringify(dados);
      expect(texto).not.toMatch(/"(offers|price|priceRange|priceCurrency|priceSpecification)"/);
      expect(texto).not.toMatch(/"@type":"Offer"/);
      expect(texto).not.toMatch(/\bDra\b/i);
      expect(texto).not.toContain("R$");
      expect(findForbiddenTerms(texto)).toEqual([]);
    }
  });
});
