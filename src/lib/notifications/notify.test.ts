import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SITE } from "@/content/site";
import type { Mail, Mailer, SendResult } from "@/lib/email/mailer";
import { visibleText } from "@/lib/email/test-utils";
import {
  type BookedNotice,
  type CancelledNotice,
  type LeadNotice,
  type NotifyDeps,
  type RescheduledNotice,
  notifyBooked,
  notifyCancelled,
  notifyCancelledByClinic,
  notifyLead,
  notifyRescheduled,
} from "./notify";
import type { EmailSettings } from "./settings";

const UNSENT = "O e-mail ao paciente não foi enviado.";
const PATIENT = "maria@teste.local";

const SETTINGS: EmailSettings = {
  ...SITE,
  email: "recepcao@clinica.test",
  notification_email: "avisos@clinica.test",
  reschedule_deadline_hours: 36,
};

const BOOKED: BookedNotice = {
  appointmentId: "0b6f3c1e-5d2a-4c8e-9a3b-1f2e3d4c5b6a",
  typeName: "Avaliação auditiva",
  modality: "presencial",
  startsAt: "2026-12-15T14:00:00.000Z",
  endsAt: "2026-12-15T15:00:00.000Z",
  name: "Maria da Silva",
  email: PATIENT,
  whatsapp: "67991234567",
  source: "agendar",
  utm: { utm_source: "google" },
  interestModelName: "Beltone Serene",
  rescheduleToken: "tok-reagendar",
  cancelToken: "tok-cancelar",
};

const RESCHEDULED: RescheduledNotice = {
  appointmentId: BOOKED.appointmentId,
  typeSlug: "avaliacao-auditiva",
  typeName: "Avaliação auditiva",
  modality: "presencial",
  previousStartsAt: "2026-12-15T14:00:00.000Z",
  startsAt: "2026-12-17T18:30:00.000Z",
  endsAt: "2026-12-17T19:30:00.000Z",
  sequence: 1,
  contact: { name: "Maria da Silva", email: PATIENT, whatsapp: "67991234567" },
  rescheduleToken: "tok-reagendar-2",
  cancelToken: "tok-cancelar-2",
};

const CANCELLED: CancelledNotice = {
  appointmentId: BOOKED.appointmentId,
  typeSlug: "avaliacao-auditiva",
  typeName: "Avaliação auditiva",
  modality: "teleconsulta",
  startsAt: "2026-12-15T14:00:00.000Z",
  contact: { name: "Maria da Silva", email: PATIENT, whatsapp: "67991234567" },
};

const LEAD: LeadNotice = {
  leadId: "b7d1c2e3-0000-4000-8000-0000000000aa",
  name: "João Pedro Souza",
  whatsapp: "67998887766",
  modelName: "Beltone Imagine",
  source: "modelo",
  pagePath: "/aparelhos-auditivos/beltone-imagine",
  utm: {},
  createdAt: "2026-12-15T21:05:00.000Z",
};

/** Caixa falsa: guarda cada e-mail na ordem e responde conforme o destinatário. */
function fakeMailer(answer: (mail: Mail) => SendResult | Promise<SendResult> = () => OK) {
  const sent: Mail[] = [];
  const mailer: Mailer = {
    async send(mail) {
      sent.push(mail);
      return answer(mail);
    },
  };
  return { mailer, sent };
}

const OK: SendResult = { ok: true, id: "id-1" };
const REFUSED: SendResult = { ok: false, reason: "validation_error" };

function deps(mailer: Mailer): NotifyDeps {
  return {
    mailer,
    settings: async () => SETTINGS,
    siteUrl: "https://plenitude.test",
    now: () => new Date("2026-12-10T12:00:00.000Z"),
  };
}

function decode(content: string) {
  return Buffer.from(content, "base64").toString("utf8");
}

const failFor = (address: string) => (mail: Mail) => (mail.to === address ? REFUSED : OK);

const APPOINTMENT_NOTICES = [
  ["booked", (d: NotifyDeps) => notifyBooked(BOOKED, d)],
  ["rescheduled", (d: NotifyDeps) => notifyRescheduled(RESCHEDULED, d)],
  ["cancelled", (d: NotifyDeps) => notifyCancelled(CANCELLED, d)],
] as const;

beforeEach(() => {
  vi.spyOn(console, "info").mockImplementation(() => {});
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("notifications notify", () => {
  it("sends every e-mail with reply-to settings email", async () => {
    const { mailer, sent } = fakeMailer();
    await notifyBooked(BOOKED, deps(mailer));
    await notifyRescheduled(RESCHEDULED, deps(mailer));
    await notifyCancelled(CANCELLED, deps(mailer));
    await notifyLead(LEAD, deps(mailer));

    expect(sent).toHaveLength(7);
    for (const mail of sent) expect(mail.replyTo).toBe("recepcao@clinica.test");
  });

  it("sends the patient e-mail first and then the clinic notice to settings notification_email", async () => {
    const { mailer, sent } = fakeMailer();
    await expect(notifyBooked(BOOKED, deps(mailer))).resolves.toEqual({ emailSent: true });

    expect(sent.map((m) => [m.to, m.subject])).toEqual([
      [
        PATIENT,
        "Agendamento confirmado: Avaliação auditiva, terça-feira, 15 de dezembro, às 10:00",
      ],
      [
        "avisos@clinica.test",
        "Novo agendamento: Avaliação auditiva, terça-feira, 15 de dezembro, às 10:00",
      ],
    ]);
    const confirmation = visibleText(sent[0].html);
    expect(confirmation).toContain(
      "Você pode reagendar ou cancelar por estes links até 36 horas antes do horário.",
    );
    expect(sent[0].html).toContain('href="https://plenitude.test/agendamento/tok-reagendar"');
    expect(sent[0].html).toContain('href="https://plenitude.test/agendamento/tok-cancelar"');
    const notice = visibleText(sent[1].html);
    for (const piece of [
      "Nome: Maria da Silva",
      "WhatsApp: 67991234567",
      `E-mail: ${PATIENT}`,
      "Origem: agendar",
      "UTM: utm_source=google",
      "Modelo de interesse: Beltone Serene",
    ]) {
      expect(notice).toContain(piece);
    }
  });

  it("booked attaches agendamento ics", async () => {
    const { mailer, sent } = fakeMailer();
    await notifyBooked(BOOKED, deps(mailer));

    const [confirmation, notice] = sent;
    expect(confirmation.attachments).toHaveLength(1);
    const [file] = confirmation.attachments!;
    expect(file.filename).toBe("agendamento.ics");
    expect(file.contentType).toMatch(/^text\/calendar/);
    const ics = decode(file.content);
    expect(ics).toContain(`UID:${BOOKED.appointmentId}@plenitudecentroauditivo.com.br\r\n`);
    expect(ics).toContain("DTSTART:20261215T140000Z\r\n");
    expect(ics).toContain("DTEND:20261215T150000Z\r\n");
    expect(ics).toContain("SEQUENCE:0\r\n");
    expect(ics).toContain("LOCATION:Rua da Paz\\, 468\\, Jardim dos Estados\\, Campo Grande/MS");
    expect(notice.attachments ?? []).toEqual([]);
  });

  it("rescheduled attaches the new ics with the same uid and the sequence", async () => {
    const { mailer, sent } = fakeMailer();
    await notifyRescheduled(RESCHEDULED, deps(mailer));

    const [file] = sent[0].attachments!;
    expect(sent[0].to).toBe(PATIENT);
    expect(sent[0].subject).toBe(
      "Horário alterado: Avaliação auditiva, quinta-feira, 17 de dezembro, às 14:30",
    );
    expect(file.filename).toBe("agendamento.ics");
    const ics = decode(file.content);
    expect(ics).toContain(`UID:${BOOKED.appointmentId}@plenitudecentroauditivo.com.br\r\n`);
    expect(ics).toContain("DTSTART:20261217T183000Z\r\n");
    expect(ics).toContain("DTEND:20261217T193000Z\r\n");
    expect(ics).toContain("SEQUENCE:1\r\n");
    expect(sent[1].to).toBe("avisos@clinica.test");
    expect(sent[1].subject).toBe(
      "Agendamento remarcado: Avaliação auditiva, quinta-feira, 17 de dezembro, às 14:30",
    );
  });

  it("cancelled sends the cancellation without attachment and then the clinic notice", async () => {
    const { mailer, sent } = fakeMailer();
    await expect(notifyCancelled(CANCELLED, deps(mailer))).resolves.toEqual({ emailSent: true });

    expect(sent.map((m) => [m.to, m.subject])).toEqual([
      [PATIENT, "Agendamento cancelado: Avaliação auditiva, terça-feira, 15 de dezembro, às 10:00"],
      [
        "avisos@clinica.test",
        "Agendamento cancelado pelo paciente: Avaliação auditiva, terça-feira, 15 de dezembro, às 10:00",
      ],
    ]);
    expect(sent[0].attachments ?? []).toEqual([]);
    expect(sent[0].html).toContain('href="https://plenitude.test/agendar"');
  });

  it("lead sends one clinic notice to settings notification_email", async () => {
    const { mailer, sent } = fakeMailer();
    await notifyLead(LEAD, deps(mailer));

    expect(sent).toHaveLength(1);
    expect(sent[0].to).toBe("avisos@clinica.test");
    expect(sent[0].subject).toBe("Novo interesse: Beltone Imagine");
    expect(visibleText(sent[0].html)).toContain("Nome: João Pedro Souza");
  });

  it("adds the unsent line to the clinic notice when the patient e-mail fails", async () => {
    for (const [, notify] of APPOINTMENT_NOTICES) {
      const failing = fakeMailer(failFor(PATIENT));
      await expect(notify(deps(failing.mailer))).resolves.toEqual({ emailSent: false });
      expect(failing.sent).toHaveLength(2);
      expect(failing.sent[1].to).toBe("avisos@clinica.test");
      expect(visibleText(failing.sent[1].html)).toContain(UNSENT);
      expect(failing.sent[1].text).toContain(UNSENT);

      const working = fakeMailer();
      await expect(notify(deps(working.mailer))).resolves.toEqual({ emailSent: true });
      expect(visibleText(working.sent[1].html)).not.toContain(UNSENT);
      expect(working.sent[1].text).not.toContain(UNSENT);
    }
  });

  it("keeps emailSent true when only the clinic notice fails", async () => {
    for (const [, notify] of APPOINTMENT_NOTICES) {
      const { mailer, sent } = fakeMailer(failFor("avisos@clinica.test"));
      await expect(notify(deps(mailer))).resolves.toEqual({ emailSent: true });
      expect(sent.map((m) => m.to)).toEqual([PATIENT, "avisos@clinica.test"]);
    }
    const lead = fakeMailer(() => {
      throw new Error("rede fora");
    });
    await expect(notifyLead(LEAD, deps(lead.mailer))).resolves.toBeUndefined();
  });

  it("returns emailSent false when the provider refuses the patient address", async () => {
    const { mailer, sent } = fakeMailer(failFor(PATIENT));
    await expect(notifyBooked(BOOKED, deps(mailer))).resolves.toEqual({ emailSent: false });
    expect(sent.map((m) => m.to)).toEqual([PATIENT, "avisos@clinica.test"]);
  });

  it("returns emailSent false without throwing when the mailer throws", async () => {
    const { mailer } = fakeMailer(() => {
      throw new Error("rede fora");
    });
    for (const [, notify] of APPOINTMENT_NOTICES) {
      await expect(notify(deps(mailer))).resolves.toEqual({ emailSent: false });
    }
  });

  it("logs each send with the kind and the id and without personal data", async () => {
    const { mailer } = fakeMailer(failFor(PATIENT));
    await notifyBooked(BOOKED, deps(mailer));
    await notifyLead(LEAD, deps(mailer));

    const lines = [
      ...vi.mocked(console.info).mock.calls,
      ...vi.mocked(console.warn).mock.calls,
    ].map((call) => call.join(" "));
    expect(lines).toEqual(
      expect.arrayContaining([
        `[email] confirmacao ${BOOKED.appointmentId} falhou: validation_error`,
        `[email] aviso-agendamento ${BOOKED.appointmentId} ok`,
        // O aviso de lead é registrado com o id do lead gravado.
        `[email] aviso-lead ${LEAD.leadId} ok`,
      ]),
    );
    for (const line of lines) {
      expect(line).not.toContain("João");
      expect(line).not.toContain("67998887766");
      expect(line).not.toContain("Maria");
      expect(line).not.toContain(PATIENT);
      expect(line).not.toContain("67991234567");
    }
  });
});

describe("notifyCancelledByClinic", () => {
  const BY_CLINIC = {
    appointmentId: BOOKED.appointmentId,
    name: "Maria da Silva",
    email: PATIENT as string | null,
    typeName: "Avaliação auditiva",
    modality: "presencial" as const,
    startsAt: "2026-12-15T14:00:00.000Z",
  };

  it("sends only the patient cancellation email", async () => {
    const { mailer, sent } = fakeMailer();
    await expect(notifyCancelledByClinic(BY_CLINIC, deps(mailer))).resolves.toEqual({
      emailSent: true,
    });
    // Só o e-mail ao paciente: a clínica foi quem cancelou, sem aviso a ela.
    expect(sent.map((m) => m.to)).toEqual([PATIENT]);
    expect(sent[0].subject).toContain("Avaliação auditiva");
    expect(sent[0].attachments).toBeUndefined();
    const text = visibleText(sent[0].html);
    expect(text).toContain("Olá, Maria.");
    expect(text).toContain("Presencial");
    expect(vi.mocked(console.info).mock.calls.map((c) => c.join(" "))).toContain(
      `[email] cancelamento ${BOOKED.appointmentId} ok`,
    );
  });

  it("logs a refused email and returns emailSent false", async () => {
    const { mailer } = fakeMailer(() => REFUSED);
    await expect(notifyCancelledByClinic(BY_CLINIC, deps(mailer))).resolves.toEqual({
      emailSent: false,
    });
    expect(vi.mocked(console.warn).mock.calls.map((c) => c.join(" "))).toContain(
      `[email] cancelamento ${BOOKED.appointmentId} falhou: validation_error`,
    );
  });

  it("counts a patient without email as a failed and logged send", async () => {
    const { mailer, sent } = fakeMailer();
    await expect(
      notifyCancelledByClinic({ ...BY_CLINIC, email: null }, deps(mailer)),
    ).resolves.toEqual({ emailSent: false });
    expect(sent).toHaveLength(0);
    const warnings = vi.mocked(console.warn).mock.calls.map((c) => c.join(" "));
    expect(warnings).toContain(`[email] cancelamento ${BOOKED.appointmentId} falhou: sem_email`);
    for (const line of warnings) expect(line).not.toContain("Maria");
  });
});
