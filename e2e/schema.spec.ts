import { expect, type Page, test } from "@playwright/test";
import { env, serviceClient } from "./db";

/** Os JSON-LD das páginas (SE-03), lidos do HTML servido, comparados com `settings` e o texto. */

type Nodo = Record<string, unknown> & { "@type"?: string };

async function dadosEstruturados(page: Page): Promise<Nodo[]> {
  const textos = await page
    .locator('script[type="application/ld+json"]')
    .evaluateAll((ss) => ss.map((s) => s.textContent ?? ""));
  return textos.map((t) => JSON.parse(t) as Nodo);
}

const doTipo = (nodos: Nodo[], tipo: string) => nodos.filter((n) => n["@type"] === tipo);

async function settings() {
  const { data, error } = await serviceClient().from("public_settings").select("*").single();
  if (error) throw error;
  return data;
}

const origem = () => env("NEXT_PUBLIC_SITE_URL").replace(/\/+$/, "");

test.describe("schema", () => {
  test("home and a clinica carry the medical business with the settings data", async ({ page }) => {
    const s = await settings();
    for (const caminho of ["/", "/a-clinica"]) {
      await page.goto(caminho);
      const clinicas = doTipo(await dadosEstruturados(page), "MedicalBusiness");
      expect(clinicas, caminho).toHaveLength(1);
      const c = clinicas[0]!;
      expect(c, caminho).toMatchObject({
        "@context": "https://schema.org",
        name: s.clinic_name,
        telephone: [s.phone_mobile, s.phone_landline],
        email: s.email,
        address: {
          "@type": "PostalAddress",
          streetAddress: `${s.address_street}, ${s.address_number}, ${s.address_district}`,
          addressLocality: s.address_city,
          addressRegion: s.address_state,
          postalCode: s.address_zip,
          addressCountry: "BR",
        },
        image: `${origem()}/brand/logo-plenitude.png`,
        founder: { "@type": "Person", name: "Luciana Delmondes" },
      });
      expect(new URL(String(c.url)).href, caminho).toBe(new URL(`${origem()}/`).href);
      expect(c, caminho).not.toHaveProperty("geo");
      expect(c, caminho).not.toHaveProperty("openingHoursSpecification");
      // A logo do schema existe.
      expect((await page.request.get("/brand/logo-plenitude.png")).status()).toBe(200);
    }
  });

  test("a clinica carries the founder person", async ({ page }) => {
    await page.goto("/a-clinica");
    const nodos = await dadosEstruturados(page);
    const pessoas = doTipo(nodos, "Person");
    expect(pessoas).toHaveLength(1);
    const p = pessoas[0]!;
    expect(p).toMatchObject({ name: "Luciana Delmondes", jobTitle: "Fonoaudióloga" });
    const clinica = doTipo(nodos, "MedicalBusiness")[0]!;
    expect((p.worksFor as Nodo)["@id"]).toBe(clinica["@id"]);
    expect((clinica.founder as Nodo)["@id"]).toBe(p["@id"]);
  });

  test("duvidas carries every question and answer shown on the page", async ({ page }) => {
    await page.goto("/duvidas");
    const itens = page.locator("main [data-duvidas] details");
    const naPagina = await itens.evaluateAll((ds) =>
      ds.map((d) => ({
        pergunta: d.querySelector("summary")?.textContent?.trim() ?? "",
        resposta: d.querySelector("summary + div")?.textContent?.trim() ?? "",
      })),
    );
    expect(naPagina.length).toBeGreaterThan(0);
    const faqs = doTipo(await dadosEstruturados(page), "FAQPage");
    expect(faqs).toHaveLength(1);
    const perguntas = faqs[0]!.mainEntity as Array<{
      "@type": string;
      name: string;
      acceptedAnswer: { "@type": string; text: string };
    }>;
    expect(perguntas.map((q) => ({ pergunta: q.name, resposta: q.acceptedAnswer.text }))).toEqual(
      naPagina,
    );
    for (const q of perguntas) {
      expect(q["@type"]).toBe("Question");
      expect(q.acceptedAnswer["@type"]).toBe("Answer");
    }
  });
});
