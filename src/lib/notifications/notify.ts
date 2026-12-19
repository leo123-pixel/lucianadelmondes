import type { BookedEvent, Modality } from "@/lib/booking/book";
import type { CancelledEvent, RescheduledEvent } from "@/lib/booking/link";
import {
  avisoAgendamento,
  avisoCancelamento,
  avisoLead,
  avisoReagendamento,
} from "@/lib/email/clinica";
import { buildIcs } from "@/lib/email/ics";
import { type EmailKind, logEmail } from "@/lib/email/log";
import type { Mail, MailAttachment, Mailer } from "@/lib/email/mailer";
import { formatAddress } from "@/lib/email/moldura";
import type { LeadEvent } from "@/lib/leads/create-lead";
import {
  cancelamentoEmail,
  confirmacaoEmail,
  type EmailPronto,
  reagendamentoEmail,
} from "@/lib/email/paciente";
import type { EmailSettings } from "./settings";

export type NotifyDeps = {
  mailer: Mailer;
  /** Lidos só quando há o que avisar; `emailSettings` nunca falha. */
  settings: () => Promise<EmailSettings>;
  /** `NEXT_PUBLIC_SITE_URL`, base dos links do e-mail. */
  siteUrl: string;
  now: () => Date;
};

export type NotifyResult = { emailSent: boolean };

export type BookedNotice = BookedEvent;

export type RescheduledNotice = RescheduledEvent;

export type CancelledNotice = CancelledEvent;

export type LeadNotice = LeadEvent;

/**
 * Monta e manda um e-mail; registra o resultado sem dado pessoal (NT-01 AC 8). Nunca lança:
 * exceção ao montar ou enviar conta como falha.
 */
async function deliver(
  deps: NotifyDeps,
  kind: EmailKind,
  recordId: string,
  build: () => Promise<Mail>,
): Promise<boolean> {
  let result;
  try {
    result = await deps.mailer.send(await build());
  } catch (error) {
    result = { ok: false as const, reason: error instanceof Error ? error.name : "error" };
  }
  logEmail(kind, recordId, result);
  return result.ok;
}

function mail(to: string, email: EmailPronto, settings: EmailSettings): Mail {
  return {
    to,
    subject: email.subject,
    html: email.html,
    text: email.text,
    replyTo: settings.email,
  };
}

function icsAttachment(ics: string): MailAttachment {
  return {
    filename: "agendamento.ics",
    content: Buffer.from(ics, "utf8").toString("base64"),
    contentType: "text/calendar; charset=utf-8",
  };
}

function location(modality: Modality, settings: EmailSettings): string {
  return modality === "presencial" ? formatAddress(settings) : "Teleconsulta";
}

async function loadSettings(deps: NotifyDeps): Promise<EmailSettings | null> {
  try {
    return await deps.settings();
  } catch (error) {
    console.error("e-mail: settings não lido", error);
    return null;
  }
}

/** Confirmação ao paciente com o `.ics` e, depois, o aviso à clínica (NT-03, NT-05 AC 1). */
export async function notifyBooked(event: BookedNotice, deps: NotifyDeps): Promise<NotifyResult> {
  const settings = await loadSettings(deps);
  if (!settings) return { emailSent: false };
  const id = event.appointmentId;

  const emailSent = await deliver(deps, "confirmacao", id, async () => {
    const email = await confirmacaoEmail(
      {
        name: event.name,
        typeName: event.typeName,
        modality: event.modality,
        startsAt: event.startsAt,
        siteUrl: deps.siteUrl,
        rescheduleToken: event.rescheduleToken,
        cancelToken: event.cancelToken,
        deadlineHours: settings.reschedule_deadline_hours,
      },
      settings,
    );
    const ics = buildIcs({
      id,
      startsAt: event.startsAt,
      endsAt: event.endsAt,
      typeName: event.typeName,
      location: location(event.modality, settings),
      sequence: 0,
      now: deps.now(),
    });
    return { ...mail(event.email, email, settings), attachments: [icsAttachment(ics)] };
  });

  await deliver(deps, "aviso-agendamento", id, async () =>
    mail(
      settings.notification_email,
      await avisoAgendamento(
        {
          typeName: event.typeName,
          modality: event.modality,
          startsAt: event.startsAt,
          name: event.name,
          whatsapp: event.whatsapp,
          email: event.email,
          source: event.source,
          utm: event.utm,
          interestModelName: event.interestModelName,
          patientEmailSent: emailSent,
        },
        settings,
      ),
      settings,
    ),
  );
  return { emailSent };
}

/** Horário novo ao paciente com o `.ics` de `SEQUENCE` maior e o aviso à clínica (NT-04 AC 1, NT-05 AC 2). */
export async function notifyRescheduled(
  event: RescheduledNotice,
  deps: NotifyDeps,
): Promise<NotifyResult> {
  const settings = await loadSettings(deps);
  if (!settings) return { emailSent: false };
  const id = event.appointmentId;

  const emailSent = await deliver(deps, "reagendamento", id, async () => {
    const email = await reagendamentoEmail(
      {
        name: event.contact.name,
        typeName: event.typeName,
        modality: event.modality,
        previousStartsAt: event.previousStartsAt,
        startsAt: event.startsAt,
        siteUrl: deps.siteUrl,
        rescheduleToken: event.rescheduleToken,
        cancelToken: event.cancelToken,
        deadlineHours: settings.reschedule_deadline_hours,
      },
      settings,
    );
    const ics = buildIcs({
      id,
      startsAt: event.startsAt,
      endsAt: event.endsAt,
      typeName: event.typeName,
      location: location(event.modality, settings),
      sequence: event.sequence,
      now: deps.now(),
    });
    return { ...mail(event.contact.email, email, settings), attachments: [icsAttachment(ics)] };
  });

  await deliver(deps, "aviso-reagendamento", id, async () =>
    mail(
      settings.notification_email,
      await avisoReagendamento(
        {
          typeName: event.typeName,
          previousStartsAt: event.previousStartsAt,
          startsAt: event.startsAt,
          name: event.contact.name,
          whatsapp: event.contact.whatsapp,
          patientEmailSent: emailSent,
        },
        settings,
      ),
      settings,
    ),
  );
  return { emailSent };
}

/** Cancelamento ao paciente, sem `.ics`, e o aviso à clínica (NT-04 AC 2, NT-05 AC 3). */
export async function notifyCancelled(
  event: CancelledNotice,
  deps: NotifyDeps,
): Promise<NotifyResult> {
  const settings = await loadSettings(deps);
  if (!settings) return { emailSent: false };
  const id = event.appointmentId;

  const emailSent = await deliver(deps, "cancelamento", id, async () =>
    mail(
      event.contact.email,
      await cancelamentoEmail(
        {
          name: event.contact.name,
          typeName: event.typeName,
          modality: event.modality,
          startsAt: event.startsAt,
          siteUrl: deps.siteUrl,
        },
        settings,
      ),
      settings,
    ),
  );

  await deliver(deps, "aviso-cancelamento", id, async () =>
    mail(
      settings.notification_email,
      await avisoCancelamento(
        {
          typeName: event.typeName,
          startsAt: event.startsAt,
          name: event.contact.name,
          whatsapp: event.contact.whatsapp,
          patientEmailSent: emailSent,
        },
        settings,
      ),
      settings,
    ),
  );
  return { emailSent };
}

export type CancelledByClinicNotice = {
  appointmentId: string;
  name: string;
  /** `patients.email` pode ser nulo: sem destino, conta como envio que falhou. */
  email: string | null;
  typeName: string;
  modality: Modality;
  startsAt: string;
};

/**
 * Cancelamento feito pela clínica no painel (E8, AL-02 AC 5 e 8): só o e-mail de
 * cancelamento ao paciente, sem aviso à clínica, que foi quem cancelou.
 */
export async function notifyCancelledByClinic(
  event: CancelledByClinicNotice,
  deps: NotifyDeps,
): Promise<NotifyResult> {
  const id = event.appointmentId;
  const to = event.email;
  if (!to) {
    logEmail("cancelamento", id, { ok: false, reason: "sem_email" });
    return { emailSent: false };
  }
  const settings = await loadSettings(deps);
  if (!settings) {
    logEmail("cancelamento", id, { ok: false, reason: "sem_settings" });
    return { emailSent: false };
  }
  const emailSent = await deliver(deps, "cancelamento", id, async () =>
    mail(
      to,
      await cancelamentoEmail(
        {
          name: event.name,
          typeName: event.typeName,
          modality: event.modality,
          startsAt: event.startsAt,
          siteUrl: deps.siteUrl,
        },
        settings,
      ),
      settings,
    ),
  );
  return { emailSent };
}

/** Aviso de novo lead à clínica (NT-05 AC 4). O lead não tem e-mail ao paciente. */
export async function notifyLead(event: LeadNotice, deps: NotifyDeps): Promise<void> {
  const settings = await loadSettings(deps);
  if (!settings) return;
  await deliver(deps, "aviso-lead", event.leadId, async () =>
    mail(settings.notification_email, await avisoLead(event, settings), settings),
  );
}
