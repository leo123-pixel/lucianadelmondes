import { describe, expect, it } from "vitest";
import { SITE } from "@/content/site";
import { confirmacaoEmail, type ConfirmacaoData } from "./paciente";
import { visibleText } from "./test-utils";

const SITE_URL = "https://plenitudecentroauditivo.com.br";
const ADDRESS = "Rua da Paz, 468, Jardim dos Estados, Campo Grande/MS";
const MAP =
  "https://www.google.com/maps/search/?api=1&query=Rua%20da%20Paz%2C%20468%2C%20Jardim%20dos%20Estados%2C%20Campo%20Grande%2FMS";
const CALL = "Antes do horário, a clínica envia pelo WhatsApp o link da chamada.";

// 10:00 em Campo Grande (UTC-4) numa terça-feira.
const CONFIRMACAO: ConfirmacaoData = {
  name: "Maria da Silva",
  typeName: "Avaliação auditiva",
  modality: "presencial",
  startsAt: "2026-12-15T14:00:00.000Z",
  siteUrl: SITE_URL,
  rescheduleToken: "tok-reagendar.abc",
  cancelToken: "tok-cancelar.xyz",
  deadlineHours: 24,
};

function links(html: string) {
  const doc = new DOMParser().parseFromString(html, "text/html");
  return Array.from(doc.querySelectorAll("a")).map((a) => ({
    text: a.textContent,
    href: a.getAttribute("href"),
  }));
}

describe("email paciente", () => {
  it("confirmation has the subject with type and long date", async () => {
    const { subject } = await confirmacaoEmail(CONFIRMACAO, SITE);
    expect(subject).toBe(
      "Agendamento confirmado: Avaliação auditiva, terça-feira, 15 de dezembro, às 10:00",
    );

    const tele = await confirmacaoEmail(
      { ...CONFIRMACAO, typeName: "Retorno e acompanhamento", startsAt: "2027-01-08T19:30:00Z" },
      SITE,
    );
    expect(tele.subject).toBe(
      "Agendamento confirmado: Retorno e acompanhamento, sexta-feira, 8 de janeiro, às 15:30",
    );
  });

  it("confirmation greets by first name and shows type modality and long date", async () => {
    const presencial = visibleText((await confirmacaoEmail(CONFIRMACAO, SITE)).html);
    expect(presencial).toContain("Olá, Maria.");
    expect(presencial).not.toContain("Maria da Silva");
    expect(presencial).toContain("Avaliação auditiva");
    expect(presencial).toContain("Presencial");
    expect(presencial).toContain("terça-feira, 15 de dezembro, às 10:00");

    const tele = visibleText(
      (
        await confirmacaoEmail(
          { ...CONFIRMACAO, name: "  João  Pedro Souza ", modality: "teleconsulta" },
          SITE,
        )
      ).html,
    );
    expect(tele).toContain("Olá, João.");
    expect(tele).toContain("Teleconsulta");
    expect(tele).not.toContain("Presencial");
  });

  it("presencial shows the address and the map link", async () => {
    const { html } = await confirmacaoEmail(CONFIRMACAO, SITE);
    expect(visibleText(html)).toContain(ADDRESS);
    expect(links(html)).toContainEqual({ text: "Ver no mapa", href: MAP });
    expect(visibleText(html)).not.toContain(CALL);
  });

  it("teleconsulta shows the call sentence and no address", async () => {
    const { html, text } = await confirmacaoEmail(
      { ...CONFIRMACAO, modality: "teleconsulta" },
      SITE,
    );
    const visible = visibleText(html);
    expect(visible).toContain(CALL);
    expect(text).toContain(CALL);
    expect(visible).not.toContain("Ver no mapa");
    expect(links(html).some((link) => link.href?.includes("google.com/maps"))).toBe(false);
    // O endereço só aparece no rodapé da moldura, nunca no corpo do e-mail.
    expect(visible.split(ADDRESS)).toHaveLength(2);
    expect(visible.indexOf(ADDRESS)).toBeGreaterThan(visible.indexOf(CALL));
  });

  it("confirmation links reschedule and cancel with the tokens and the deadline", async () => {
    const { html } = await confirmacaoEmail(
      { ...CONFIRMACAO, siteUrl: `${SITE_URL}/`, deadlineHours: 48 },
      SITE,
    );
    expect(links(html)).toContainEqual({
      text: "Reagendar",
      href: `${SITE_URL}/agendamento/tok-reagendar.abc`,
    });
    expect(links(html)).toContainEqual({
      text: "Cancelar",
      href: `${SITE_URL}/agendamento/tok-cancelar.xyz`,
    });
    expect(visibleText(html)).toContain(
      "Você pode reagendar ou cancelar por estes links até 48 horas antes do horário.",
    );
  });

  it("confirmation text part has the same information as the html", async () => {
    const { text } = await confirmacaoEmail(CONFIRMACAO, SITE);
    for (const piece of [
      "Olá, Maria.",
      "Avaliação auditiva",
      "Presencial",
      "terça-feira, 15 de dezembro, às 10:00",
      ADDRESS,
      `Ver no mapa ${MAP}`,
      `Reagendar ${SITE_URL}/agendamento/tok-reagendar.abc`,
      `Cancelar ${SITE_URL}/agendamento/tok-cancelar.xyz`,
      "Você pode reagendar ou cancelar por estes links até 24 horas antes do horário.",
    ]) {
      expect(text).toContain(piece);
    }
  });

  it("confirmation plain text matches the snapshot", async () => {
    const { text } = await confirmacaoEmail(CONFIRMACAO, SITE);
    expect(text).toMatchSnapshot();
  });

  it("escapes the patient name in the html", async () => {
    const { html, text } = await confirmacaoEmail(
      { ...CONFIRMACAO, name: "<b>Ana&Bia> da Silva" },
      SITE,
    );
    expect(html).toContain("Olá, &lt;b&gt;Ana&amp;Bia&gt;.");
    expect(html).not.toContain("<b>Ana");
    expect(visibleText(html)).toContain("Olá, <b>Ana&Bia>.");
    expect(text).toContain("Olá, <b>Ana&Bia>.");
  });
});
