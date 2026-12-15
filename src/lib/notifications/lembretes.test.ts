import { afterEach, describe, expect, it } from "vitest";
import { SITE } from "@/content/site";
import type { Mail, Mailer, SendResult } from "@/lib/email/mailer";
import { type ClaimedReminder, type ReminderRepository, sendReminders } from "./lembretes";
import type { EmailSettings } from "./settings";

const SETTINGS: EmailSettings = {
  ...SITE,
  email: "recepcao@clinica.test",
  notification_email: "avisos@clinica.test",
  reschedule_deadline_hours: 24,
};

const originalTz = process.env.TZ;

async function inProcessZone<T>(zone: string, run: () => Promise<T>): Promise<T> {
  process.env.TZ = zone;
  try {
    return await run();
  } finally {
    process.env.TZ = originalTz;
  }
}

const ZONES = ["UTC", "Asia/Tokyo"];

type Row = Omit<ClaimedReminder, "claimedAt"> & {
  status: "confirmado" | "cancelado";
  reminderSentAt: string | null;
};

/**
 * O banco em memória, com a regra de `claim_reminders` e `release_reminder`: marca só os
 * confirmados da janela sem lembrete e devolve a marca só se ainda for a mesma. O carimbo
 * tem microssegundos, como o do Postgres.
 */
function fakeRepo(rows: Row[]) {
  const calls: { from: string; to: string }[] = [];
  const releases: { id: string; claimedAt: string }[] = [];
  let tick = 0;
  const repo: ReminderRepository = {
    async claim(from, to) {
      calls.push({ from: from.toISOString(), to: to.toISOString() });
      tick += 1;
      const claimedAt = `2026-12-15T14:00:00.${String(123456 + tick).padStart(6, "0")}+00:00`;
      return rows
        .filter(
          (r) =>
            r.status === "confirmado" &&
            r.reminderSentAt === null &&
            r.startsAt >= from.toISOString() &&
            r.startsAt < to.toISOString(),
        )
        .map((r) => {
          r.reminderSentAt = claimedAt;
          const { status: _s, reminderSentAt: _r, ...rest } = r;
          return { ...rest, claimedAt };
        });
    },
    async release(id, claimedAt) {
      releases.push({ id, claimedAt });
      const row = rows.find((r) => r.id === id);
      if (!row || row.reminderSentAt !== claimedAt) return false;
      row.reminderSentAt = null;
      return true;
    },
  };
  return { repo, calls, releases };
}

function fakeMailer(fail: (mail: Mail) => SendResult | "throw" | null = () => null) {
  const sent: Mail[] = [];
  const mailer: Mailer = {
    async send(mail) {
      const failure = fail(mail);
      if (failure === "throw") throw new TypeError("fetch failed");
      if (failure) return failure;
      sent.push(mail);
      return { ok: true, id: `id-${sent.length}` };
    },
  };
  return { mailer, sent };
}

function row(over: Partial<Row> & Pick<Row, "id" | "startsAt">): Row {
  return {
    endsAt: new Date(new Date(over.startsAt).getTime() + 40 * 60_000).toISOString(),
    modality: "presencial",
    typeName: "Avaliação auditiva",
    name: "Maria da Silva",
    email: `${over.id}@teste.local`,
    status: "confirmado",
    reminderSentAt: null,
    ...over,
  };
}

// 15/12/2026 às 10:00 de Campo Grande (UTC-4): amanhã é 16/12, de 04:00Z a 04:00Z do dia 17.
const NOW = new Date("2026-12-15T14:00:00Z");

describe("notifications lembretes", () => {
  afterEach(() => {
    process.env.TZ = originalTz;
  });

  it("claims the next day in Campo Grande", async () => {
    for (const zone of ZONES) {
      const windows = await inProcessZone(zone, async () => {
        const result: { from: string; to: string }[] = [];
        for (const now of [
          NOW,
          // 23:30 de 15/12 em Campo Grande: em UTC (e em Tóquio) já é 16/12.
          new Date("2026-12-16T03:30:00Z"),
          // 00:10 de 16/12 em Campo Grande: amanhã passa a ser 17/12.
          new Date("2026-12-16T04:10:00Z"),
        ]) {
          const { repo, calls } = fakeRepo([]);
          await sendReminders(now, {
            repo,
            mailer: fakeMailer().mailer,
            settings: async () => SETTINGS,
          });
          result.push(...calls);
        }
        return result;
      });
      expect(windows, zone).toEqual([
        { from: "2026-12-16T04:00:00.000Z", to: "2026-12-17T04:00:00.000Z" },
        { from: "2026-12-16T04:00:00.000Z", to: "2026-12-17T04:00:00.000Z" },
        { from: "2026-12-17T04:00:00.000Z", to: "2026-12-18T04:00:00.000Z" },
      ]);
    }
  });

  it("sends one reminder per claimed appointment and counts them", async () => {
    for (const zone of ZONES) {
      await inProcessZone(zone, async () => {
        const rows = [
          row({ id: "amanha-cedo", startsAt: "2026-12-16T04:00:00.000Z" }),
          row({
            id: "amanha-tele",
            startsAt: "2026-12-16T18:30:00.000Z",
            modality: "teleconsulta",
            typeName: "Retorno e acompanhamento",
            name: "João Pereira",
          }),
          // Descartados: hoje, depois de amanhã (00:00 de 17/12 em Campo Grande), cancelado.
          row({ id: "hoje", startsAt: "2026-12-15T20:00:00.000Z" }),
          row({ id: "depois", startsAt: "2026-12-17T04:00:00.000Z" }),
          row({ id: "cancelado", startsAt: "2026-12-16T13:00:00.000Z", status: "cancelado" }),
        ];
        const { repo, releases } = fakeRepo(rows);
        const { mailer, sent } = fakeMailer();
        const deps = { repo, mailer, settings: async () => SETTINGS };

        expect(await sendReminders(NOW, deps)).toEqual({ sent: 2 });
        expect(sent.map((m) => [m.to, m.subject])).toEqual([
          ["amanha-cedo@teste.local", "Lembrete: Avaliação auditiva amanhã, às 00:00"],
          ["amanha-tele@teste.local", "Lembrete: Retorno e acompanhamento amanhã, às 14:30"],
        ]);
        for (const mail of sent) {
          expect(mail.replyTo).toBe("recepcao@clinica.test");
          expect(mail.attachments ?? []).toEqual([]);
          expect(mail.text).toContain("Para mudar ou cancelar, fale com a clínica pelo WhatsApp.");
        }
        expect(sent[0]!.text).toContain("Olá, Maria.");
        expect(sent[0]!.text).toContain("quarta-feira, 16 de dezembro, às 00:00");
        expect(sent[1]!.text).toContain("Olá, João.");
        expect(sent[1]!.text).toContain(
          "Antes do horário, a clínica envia pelo WhatsApp o link da chamada.",
        );
        expect(releases).toEqual([]);
        expect(rows.filter((r) => r.reminderSentAt !== null).map((r) => r.id)).toEqual([
          "amanha-cedo",
          "amanha-tele",
        ]);

        // A segunda rodada não acha nada para marcar e não manda nada.
        expect(await sendReminders(NOW, deps)).toEqual({ sent: 0 });
        expect(sent).toHaveLength(2);
      });
    }
  });

  it("releases the claim when the send fails", async () => {
    for (const zone of ZONES) {
      await inProcessZone(zone, async () => {
        const rows = [
          row({ id: "recusado", startsAt: "2026-12-16T13:00:00.000Z" }),
          row({ id: "rede", startsAt: "2026-12-16T14:00:00.000Z" }),
          row({ id: "enviado", startsAt: "2026-12-16T15:00:00.000Z" }),
        ];
        const { repo, releases } = fakeRepo(rows);
        let falhar = true;
        const { mailer, sent } = fakeMailer((mail) => {
          if (!falhar) return null;
          if (mail.to === "recusado@teste.local") return { ok: false, reason: "validation_error" };
          if (mail.to === "rede@teste.local") return "throw";
          return null;
        });
        const deps = { repo, mailer, settings: async () => SETTINGS };

        expect(await sendReminders(NOW, deps)).toEqual({ sent: 1 });
        // A marca devolvida é o carimbo exato da rodada, com microssegundos.
        expect(releases).toEqual([
          { id: "recusado", claimedAt: "2026-12-15T14:00:00.123457+00:00" },
          { id: "rede", claimedAt: "2026-12-15T14:00:00.123457+00:00" },
        ]);
        expect(rows.map((r) => [r.id, r.reminderSentAt])).toEqual([
          ["recusado", null],
          ["rede", null],
          ["enviado", "2026-12-15T14:00:00.123457+00:00"],
        ]);

        // A próxima rodada do dia manda os dois que falharam, e só eles.
        falhar = false;
        expect(await sendReminders(NOW, deps)).toEqual({ sent: 2 });
        expect(sent.map((m) => m.to)).toEqual([
          "enviado@teste.local",
          "recusado@teste.local",
          "rede@teste.local",
        ]);
        expect(rows.every((r) => r.reminderSentAt !== null)).toBe(true);
      });
    }
  });
});
