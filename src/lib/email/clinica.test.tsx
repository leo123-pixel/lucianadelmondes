import { describe, expect, it } from "vitest";
import { SITE } from "@/content/site";
import { avisoAgendamento, avisoCancelamento, avisoLead, avisoReagendamento } from "./clinica";
import { visibleText } from "./test-utils";

const UNSENT = "O e-mail ao paciente não foi enviado.";

const AGENDAMENTO = {
  typeName: "Avaliação auditiva",
  modality: "presencial" as const,
  startsAt: "2026-12-15T14:00:00.000Z",
  name: "Maria da Silva",
  whatsapp: "67991234567",
  email: "maria@teste.local",
  source: "landing-avaliacao",
  utm: { utm_source: "google", utm_campaign: "audicao" },
  interestModelName: "Beltone Serene",
  patientEmailSent: true,
};

const REAGENDAMENTO = {
  typeName: "Avaliação auditiva",
  previousStartsAt: "2026-12-15T14:00:00.000Z",
  startsAt: "2026-12-17T18:30:00.000Z",
  name: "Maria da Silva",
  whatsapp: "67991234567",
  patientEmailSent: true,
};

const CANCELAMENTO = {
  typeName: "Avaliação auditiva",
  startsAt: "2026-12-15T14:00:00.000Z",
  name: "Maria da Silva",
  whatsapp: "67991234567",
  patientEmailSent: true,
};

const LEAD = {
  name: "João Pedro Souza",
  whatsapp: "67998887766",
  modelName: "Beltone Imagine",
  source: "modelo",
  pagePath: "/aparelhos-auditivos/beltone-imagine",
  utm: { utm_source: "instagram" },
  createdAt: "2026-12-15T21:05:00.000Z",
};

describe("email clinica", () => {
  it("booking notice has the patient data source utm and model", async () => {
    const { subject, html, text } = await avisoAgendamento(AGENDAMENTO, SITE);
    const visible = visibleText(html);

    expect(subject).toBe(
      "Novo agendamento: Avaliação auditiva, terça-feira, 15 de dezembro, às 10:00",
    );
    for (const piece of [
      "Atendimento: Avaliação auditiva",
      "Data e horário: terça-feira, 15 de dezembro, às 10:00",
      "Modalidade: Presencial",
      "Nome: Maria da Silva",
      "WhatsApp: 67991234567",
      "E-mail: maria@teste.local",
      "Origem: landing-avaliacao",
      "UTM: utm_source=google, utm_campaign=audicao",
      "Modelo de interesse: Beltone Serene",
    ]) {
      expect(visible).toContain(piece);
      expect(text).toContain(piece);
    }
    expect(visible).not.toContain(UNSENT);

    // Sem modelo e sem UTM, por teleconsulta.
    const semModelo = visibleText(
      (
        await avisoAgendamento(
          {
            ...AGENDAMENTO,
            modality: "teleconsulta",
            source: "agendar",
            utm: {},
            interestModelName: null,
          },
          SITE,
        )
      ).html,
    );
    expect(semModelo).toContain("Modalidade: Teleconsulta");
    expect(semModelo).toContain("Origem: agendar");
    expect(semModelo).toContain("UTM: sem UTM");
    expect(semModelo).not.toContain("Modelo de interesse");
  });

  it("reschedule notice has old and new times name and whatsapp", async () => {
    const { subject, html } = await avisoReagendamento(REAGENDAMENTO, SITE);
    const visible = visibleText(html);

    expect(subject).toBe(
      "Agendamento remarcado: Avaliação auditiva, quinta-feira, 17 de dezembro, às 14:30",
    );
    expect(visible).toContain("Horário anterior: terça-feira, 15 de dezembro, às 10:00");
    expect(visible).toContain("Novo horário: quinta-feira, 17 de dezembro, às 14:30");
    expect(visible).toContain("Nome: Maria da Silva");
    expect(visible).toContain("WhatsApp: 67991234567");
  });

  it("cancel notice has the time name and whatsapp", async () => {
    const { subject, html } = await avisoCancelamento(CANCELAMENTO, SITE);
    const visible = visibleText(html);

    expect(subject).toBe(
      "Agendamento cancelado pelo paciente: Avaliação auditiva, terça-feira, 15 de dezembro, às 10:00",
    );
    expect(visible).toContain("Data e horário: terça-feira, 15 de dezembro, às 10:00");
    expect(visible).toContain("Nome: Maria da Silva");
    expect(visible).toContain("WhatsApp: 67991234567");
  });

  it("lead notice has name whatsapp model page utm and time", async () => {
    const { subject, html, text } = await avisoLead(LEAD, SITE);
    const visible = visibleText(html);

    expect(subject).toBe("Novo interesse: Beltone Imagine");
    for (const piece of [
      "Nome: João Pedro Souza",
      "WhatsApp: 67998887766",
      "Modelo: Beltone Imagine",
      "Página: /aparelhos-auditivos/beltone-imagine",
      "UTM: utm_source=instagram",
      // 21:05 UTC é 17:05 em Campo Grande.
      "Data e horário: terça-feira, 15 de dezembro, às 17:05",
    ]) {
      expect(visible).toContain(piece);
      expect(text).toContain(piece);
    }

    const semModelo = await avisoLead({ ...LEAD, modelName: null }, SITE);
    expect(semModelo.subject).toBe("Novo interesse: sem modelo escolhido");
    expect(visibleText(semModelo.html)).toContain("Modelo: sem modelo escolhido");
  });

  it("notices add the unsent line only when the patient e-mail was not sent", async () => {
    const enviados = [
      await avisoAgendamento(AGENDAMENTO, SITE),
      await avisoReagendamento(REAGENDAMENTO, SITE),
      await avisoCancelamento(CANCELAMENTO, SITE),
    ];
    const naoEnviados = [
      await avisoAgendamento({ ...AGENDAMENTO, patientEmailSent: false }, SITE),
      await avisoReagendamento({ ...REAGENDAMENTO, patientEmailSent: false }, SITE),
      await avisoCancelamento({ ...CANCELAMENTO, patientEmailSent: false }, SITE),
    ];
    for (const aviso of enviados) expect(visibleText(aviso.html)).not.toContain(UNSENT);
    for (const aviso of naoEnviados) {
      expect(visibleText(aviso.html)).toContain(UNSENT);
      expect(aviso.text).toContain(UNSENT);
    }
  });

  it("subjects carry no name e-mail or whatsapp", async () => {
    const subjects = [
      (await avisoAgendamento(AGENDAMENTO, SITE)).subject,
      (await avisoAgendamento({ ...AGENDAMENTO, patientEmailSent: false }, SITE)).subject,
      (await avisoReagendamento(REAGENDAMENTO, SITE)).subject,
      (await avisoCancelamento(CANCELAMENTO, SITE)).subject,
      (await avisoLead(LEAD, SITE)).subject,
      (await avisoLead({ ...LEAD, modelName: null }, SITE)).subject,
    ];
    expect(subjects).toHaveLength(6);
    for (const subject of subjects) {
      for (const personal of [
        "Maria",
        "Silva",
        "João",
        "Souza",
        "maria@teste.local",
        "67991234567",
        "67998887766",
        "@",
      ]) {
        expect(subject).not.toContain(personal);
      }
      expect(subject).not.toMatch(/\d{8,}/);
    }
  });

  it("escapes the typed name e-mail and utm in the html", async () => {
    const typed = "<b>Ana&Bia>";
    const utm = { utm_source: "<script>x</script>", utm_campaign: "a&b" };
    const notices = [
      await avisoAgendamento(
        { ...AGENDAMENTO, name: typed, email: "ana&bia@teste.local", utm },
        SITE,
      ),
      await avisoReagendamento({ ...REAGENDAMENTO, name: typed }, SITE),
      await avisoCancelamento({ ...CANCELAMENTO, name: typed }, SITE),
      await avisoLead({ ...LEAD, name: typed, utm }, SITE),
    ];
    for (const { html } of notices) {
      expect(html).toContain("&lt;b&gt;Ana&amp;Bia&gt;");
      expect(html).not.toContain("<b>Ana");
      expect(visibleText(html)).toContain(typed);
    }
    for (const html of [notices[0].html, notices[3].html]) {
      expect(html).not.toContain("<script>");
      expect(html).toContain("&lt;script&gt;x&lt;/script&gt;");
      expect(visibleText(html)).toContain("<script>x</script>");
    }
    expect(notices[0].html).toContain("ana&amp;bia@teste.local");
    expect(visibleText(notices[0].html)).toContain("ana&bia@teste.local");
  });
});
