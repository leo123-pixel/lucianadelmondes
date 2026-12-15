import type { Modality } from "@/lib/booking/book";
import { addDays, localDate, localToUtc } from "@/lib/booking/timezone";
import { logEmail } from "@/lib/email/log";
import type { Mailer, SendResult } from "@/lib/email/mailer";
import { lembreteEmail } from "@/lib/email/paciente";
import type { EmailSettings } from "./settings";

/** Um agendamento que esta rodada marcou (`reminder_sent_at = claimedAt`) e deve lembrar. */
export type ClaimedReminder = {
  id: string;
  startsAt: string;
  endsAt: string;
  /** O carimbo exato que o banco devolveu (com microssegundos), para devolver a marca. */
  claimedAt: string;
  modality: Modality;
  typeName: string;
  name: string;
  email: string;
};

export type ReminderRepository = {
  /** `claim_reminders`: marca e devolve os agendamentos da janela ainda sem lembrete. */
  claim(from: Date, to: Date): Promise<ClaimedReminder[]>;
  /** `release_reminder`: volta a marca a nulo se ainda for a desta rodada. */
  release(id: string, claimedAt: string): Promise<boolean>;
};

export type ReminderDeps = {
  repo: ReminderRepository;
  mailer: Mailer;
  settings: () => Promise<EmailSettings>;
};

/** O dia seguinte de Campo Grande, em UTC: [00:00 de amanhã, 00:00 de depois de amanhã). */
export function reminderWindow(now: Date): { from: Date; to: Date } {
  const amanha = addDays(localDate(now), 1);
  return { from: localToUtc(amanha, "00:00"), to: localToUtc(addDays(amanha, 1), "00:00") };
}

/**
 * Lembrete da véspera (NT-06): marca os agendamentos confirmados de amanhã que ainda não
 * tiveram lembrete e manda um a cada um. Só quem marcou envia, então rodadas repetidas ou
 * em paralelo não mandam dois (AC 4). Um envio que falha devolve a marca para a próxima
 * rodada (AC 5). Erro do banco ao marcar sobe para a rota.
 */
export async function sendReminders(now: Date, deps: ReminderDeps): Promise<{ sent: number }> {
  const { from, to } = reminderWindow(now);
  const claimed = await deps.repo.claim(from, to);
  let settings: EmailSettings | undefined;
  let sent = 0;

  for (const reminder of claimed) {
    let result: SendResult;
    try {
      settings ??= await deps.settings();
      const email = await lembreteEmail(
        {
          name: reminder.name,
          typeName: reminder.typeName,
          modality: reminder.modality,
          startsAt: reminder.startsAt,
        },
        settings,
      );
      result = await deps.mailer.send({
        to: reminder.email,
        subject: email.subject,
        html: email.html,
        text: email.text,
        replyTo: settings.email,
      });
    } catch (error) {
      result = { ok: false, reason: error instanceof Error ? error.name || "error" : "error" };
    }
    logEmail("lembrete", reminder.id, result);
    if (result.ok) {
      sent += 1;
      continue;
    }
    try {
      await deps.repo.release(reminder.id, reminder.claimedAt);
    } catch (error) {
      console.error(
        `[email] lembrete ${reminder.id}: marca não devolvida`,
        error instanceof Error ? error.name : "error",
      );
    }
  }
  return { sent };
}
