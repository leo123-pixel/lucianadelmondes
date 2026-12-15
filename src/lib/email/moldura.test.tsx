import { describe, expect, it } from "vitest";
import { SITE, type PublicSettings } from "@/content/site";
import { LinkTexto, Moldura, Paragrafo, Titulo } from "./moldura";
import { renderEmail } from "./render";
import { todosOsEmails } from "./test-emails";
import { auditStyles, visibleText } from "./test-utils";

const LINE =
  "Plenitude Centro Auditivo · CNPJ 66.299.768/0001-16 · Luciana Delmondes, Fonoaudióloga";

function email(settings: PublicSettings = SITE) {
  return renderEmail(
    <Moldura settings={settings} preview="Seu horário está confirmado.">
      <Titulo>Agendamento confirmado</Titulo>
      <Paragrafo>Conteúdo do e-mail de teste.</Paragrafo>
      <Paragrafo>
        <LinkTexto href="https://exemplo.test/agendar">Agendar outro horário</LinkTexto>
      </Paragrafo>
    </Moldura>,
  );
}

describe("email moldura", () => {
  it("renders html with lang pt-BR and a plain text part", async () => {
    const { html, text } = await email();

    expect(html).toMatch(/<html[^>]*\slang="pt-BR"/);
    // O texto puro tem o que o HTML mostra: logotipo, conteúdo, link com o endereço e rodapé.
    for (const piece of [
      "PLENITUDE",
      "CENTRO AUDITIVO",
      "Conteúdo do e-mail de teste.",
      "Agendar outro horário https://exemplo.test/agendar",
      "Rua da Paz, 468, Jardim dos Estados, Campo Grande/MS",
      "(67) 99127-2015",
      "(67) 3301-9858",
      LINE,
    ]) {
      expect(text).toContain(piece);
    }
    expect(text.toUpperCase()).toContain("AGENDAMENTO CONFIRMADO");
    expect(text).not.toMatch(/<[a-z]/i);
    // A prévia não entra no texto puro como conteúdo.
    expect(text).not.toContain("Seu horário está confirmado.");
  });

  it("shows the logotype and the footer read from settings", async () => {
    const { html } = await email();
    const doc = new DOMParser().parseFromString(html, "text/html");
    const visible = visibleText(html);

    expect(doc.querySelector("[data-logo]")?.textContent).toBe("PLENITUDECENTRO AUDITIVO");
    // O rodapé fecha o e-mail: endereço, WhatsApp, fixo e a linha de identificação.
    expect(visible.endsWith(LINE)).toBe(true);
    expect(visible.indexOf("Conteúdo do e-mail de teste.")).toBeLessThan(
      visible.indexOf("Rua da Paz, 468, Jardim dos Estados, Campo Grande/MS"),
    );
    const whatsapp = doc.querySelector('a[href="https://wa.me/5567991272015"]');
    expect(whatsapp?.textContent).toBe("(67) 99127-2015");
    expect(doc.querySelector('a[href="tel:+556733019858"]')?.textContent).toBe("(67) 3301-9858");

    // Outros valores nos settings aparecem no rodapé.
    const outra = await email({
      ...SITE,
      address_street: "Avenida Afonso Pena",
      address_number: "1000",
      address_district: "Centro",
      whatsapp: "5567988887777",
      phone_mobile: "(67) 98888-7777",
      phone_landline: "(67) 3000-1111",
    });
    const outroDoc = new DOMParser().parseFromString(outra.html, "text/html");
    expect(visibleText(outra.html)).toContain("Avenida Afonso Pena, 1000, Centro, Campo Grande/MS");
    expect(visibleText(outra.html)).not.toContain("Rua da Paz");
    expect(outroDoc.querySelector('a[href="https://wa.me/5567988887777"]')?.textContent).toBe(
      "(67) 98888-7777",
    );
    expect(outroDoc.querySelector('a[href="tel:+556730001111"]')?.textContent).toBe(
      "(67) 3000-1111",
    );
  });

  it("uses 18 px reading text AA contrast and no ouro text", async () => {
    const { html } = await email();
    const { fontSizes, pairs } = auditStyles(html);

    expect(fontSizes.length).toBeGreaterThan(0);
    for (const size of fontSizes) expect(size).toBeGreaterThanOrEqual(18);
    expect(pairs.length).toBeGreaterThan(0);
    for (const pair of pairs) {
      expect(pair.ratio, `${pair.color} sobre ${pair.background}`).toBeGreaterThanOrEqual(4.5);
    }
    // O fundo é o off-white do Manual e o ouro só aparece como filete.
    const doc = new DOMParser().parseFromString(html, "text/html");
    expect(doc.body.style.backgroundColor).toBe("rgb(243, 243, 242)");
    expect(html.toLowerCase()).toContain("#d6a94c");
    expect(pairs.map((pair) => pair.color)).not.toContain("rgb(214, 169, 76)");
    // Títulos e links no bronze de texto, que passa o AA sobre o off-white.
    expect(pairs.map((pair) => pair.color)).toContain("rgb(128, 98, 45)");
    // A mesma regra vale para cada e-mail real, nas duas modalidades.
    const emails = await todosOsEmails();
    expect(emails.length).toBeGreaterThanOrEqual(13);
    for (const [nome, real] of emails) {
      const audit = auditStyles(real.html);
      expect(audit.fontSizes.length, nome).toBeGreaterThan(0);
      for (const size of audit.fontSizes) expect(size, nome).toBeGreaterThanOrEqual(18);
      expect(audit.pairs.length, nome).toBeGreaterThan(0);
      for (const pair of audit.pairs) {
        expect(
          pair.ratio,
          `${nome}: ${pair.color} sobre ${pair.background}`,
        ).toBeGreaterThanOrEqual(4.5);
      }
      expect(
        audit.pairs.map((pair) => pair.color),
        nome,
      ).not.toContain("rgb(214, 169, 76)");
    }
  });
});
