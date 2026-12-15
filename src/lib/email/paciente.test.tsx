import { describe, expect, it } from "vitest";
import { SITE } from "@/content/site";
import {
  cancelamentoEmail,
  confirmacaoEmail,
  type ConfirmacaoData,
  lembreteEmail,
  reagendamentoEmail,
} from "./paciente";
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

  it("reschedule shows old and new times the place and the new links", async () => {
    const data = {
      ...CONFIRMACAO,
      previousStartsAt: "2026-12-15T14:00:00.000Z",
      startsAt: "2026-12-17T18:30:00.000Z",
      rescheduleToken: "tok-reagendar-novo",
      cancelToken: "tok-cancelar-novo",
    };
    const { subject, html, text } = await reagendamentoEmail(data, SITE);
    const visible = visibleText(html);

    expect(subject).toBe(
      "Horário alterado: Avaliação auditiva, quinta-feira, 17 de dezembro, às 14:30",
    );
    expect(visible).toContain("Olá, Maria.");
    expect(visible).toContain("Dia e horário anterior terça-feira, 15 de dezembro, às 10:00");
    expect(visible).toContain("Novo dia e horário quinta-feira, 17 de dezembro, às 14:30");
    expect(visible).toContain(ADDRESS);
    expect(links(html)).toContainEqual({ text: "Ver no mapa", href: MAP });
    expect(links(html)).toContainEqual({
      text: "Reagendar",
      href: `${SITE_URL}/agendamento/tok-reagendar-novo`,
    });
    expect(links(html)).toContainEqual({
      text: "Cancelar",
      href: `${SITE_URL}/agendamento/tok-cancelar-novo`,
    });
    expect(html).not.toContain("tok-reagendar.abc");
    for (const piece of [
      "terça-feira, 15 de dezembro, às 10:00",
      "quinta-feira, 17 de dezembro, às 14:30",
      `Reagendar ${SITE_URL}/agendamento/tok-reagendar-novo`,
      `Cancelar ${SITE_URL}/agendamento/tok-cancelar-novo`,
    ]) {
      expect(text).toContain(piece);
    }

    // Teleconsulta: a frase da chamada no lugar do endereço, como na confirmação.
    const tele = await reagendamentoEmail({ ...data, modality: "teleconsulta" }, SITE);
    expect(visibleText(tele.html)).toContain(CALL);
    expect(links(tele.html).some((link) => link.href?.includes("google.com/maps"))).toBe(false);
  });

  it("cancel says it was cancelled and links to agendar", async () => {
    const { subject, html, text } = await cancelamentoEmail(
      {
        name: "Maria da Silva",
        typeName: "Avaliação auditiva",
        modality: "presencial",
        startsAt: "2026-12-15T14:00:00.000Z",
        siteUrl: `${SITE_URL}/`,
      },
      SITE,
    );
    const visible = visibleText(html);

    expect(subject).toBe(
      "Agendamento cancelado: Avaliação auditiva, terça-feira, 15 de dezembro, às 10:00",
    );
    expect(visible).toContain("Seu agendamento foi cancelado.");
    expect(visible).toContain("terça-feira, 15 de dezembro, às 10:00");
    expect(links(html)).toContainEqual({
      text: "Agendar outro horário",
      href: `${SITE_URL}/agendar`,
    });
    // Nenhum link do agendamento cancelado.
    expect(links(html).some((link) => link.href?.includes("/agendamento/"))).toBe(false);
    expect(visible).not.toMatch(/Reagendar|Você pode reagendar/);
    expect(text).toContain("Seu agendamento foi cancelado.");
    expect(text).toContain(`Agendar outro horário ${SITE_URL}/agendar`);
  });

  it("reminder has the subject time place and the WhatsApp sentence", async () => {
    const data = {
      name: "Maria da Silva",
      typeName: "Avaliação auditiva",
      modality: "presencial" as const,
      startsAt: "2026-12-16T12:30:00.000Z",
    };
    const { subject, html, text } = await lembreteEmail(data, SITE);
    const visible = visibleText(html);

    expect(subject).toBe("Lembrete: Avaliação auditiva amanhã, às 08:30");
    expect(visible).toContain("Olá, Maria.");
    expect(visible).toContain("quarta-feira, 16 de dezembro, às 08:30");
    expect(visible).toContain(ADDRESS);
    expect(links(html)).toContainEqual({ text: "Ver no mapa", href: MAP });
    expect(visible).toContain("Para mudar ou cancelar, fale com a clínica pelo WhatsApp.");
    expect(links(html)).toContainEqual({
      text: "(67) 99127-2015",
      href: "https://wa.me/5567991272015",
    });
    // O lembrete não leva os links assinados.
    expect(links(html).some((link) => link.href?.includes("/agendamento/"))).toBe(false);
    for (const piece of [
      "quarta-feira, 16 de dezembro, às 08:30",
      "Para mudar ou cancelar, fale com a clínica pelo WhatsApp.",
      "(67) 99127-2015 https://wa.me/5567991272015",
    ]) {
      expect(text).toContain(piece);
    }

    const tele = await lembreteEmail({ ...data, modality: "teleconsulta" }, SITE);
    expect(visibleText(tele.html)).toContain(CALL);
    expect(links(tele.html).some((link) => link.href?.includes("google.com/maps"))).toBe(false);
  });
});
