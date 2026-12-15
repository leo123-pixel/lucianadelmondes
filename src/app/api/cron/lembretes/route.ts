import { createHash, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { getServerEnv } from "@/env";
import { createMailer } from "@/lib/email/mailer";
import { sendReminders } from "@/lib/notifications/lembretes";
import { serviceReminderRepository } from "@/lib/notifications/repository";
import { emailSettings } from "@/lib/notifications/settings";

const NO_STORE = { "Cache-Control": "no-store" };

const digest = (value: string) => createHash("sha256").update(value).digest();

/**
 * `Authorization: Bearer <CRON_SECRET>`, como a Vercel chama. A comparação é em tempo
 * constante sobre o hash dos dois lados, que têm sempre o mesmo tamanho.
 */
function authorized(header: string | null, secret: string | undefined): boolean {
  if (!secret || !header) return false;
  return timingSafeEqual(digest(header), digest(`Bearer ${secret}`));
}

/**
 * Lembrete da véspera (NT-06), chamado pelo cron da Vercel às 14:00 UTC. Sem o segredo,
 * `401` sem ler o banco nem enviar (AC 6); senão `200 { sent }`; banco fora, `500` sem dado.
 */
export async function GET(request: Request) {
  const env = getServerEnv();
  if (!authorized(request.headers.get("authorization"), env.CRON_SECRET)) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401, headers: NO_STORE });
  }
  try {
    const { sent } = await sendReminders(new Date(), {
      repo: serviceReminderRepository(),
      mailer: createMailer(env),
      settings: () => emailSettings(),
    });
    return NextResponse.json({ sent }, { headers: NO_STORE });
  } catch (error) {
    console.error("lembretes: rodada não concluída", error instanceof Error ? error.name : "error");
    return NextResponse.json({ error: "unavailable" }, { status: 500, headers: NO_STORE });
  }
}
