"use server";

import { headers } from "next/headers";
import { getServerEnv } from "@/env";
import { createMailer } from "@/lib/email/mailer";
import { notifyLead } from "@/lib/notifications/notify";
import { emailSettings } from "@/lib/notifications/settings";
import { checkRateLimit, clientIp } from "@/lib/security/rate-limit";
import { type LeadState, createLead } from "./create-lead";
import { readLeadForm } from "./form";
import { serviceLeadRepository } from "./repository";

/** Server Action do formulário de lead: funciona com e sem JavaScript (AP-04, AC 10). */
export async function submitLead(_prev: LeadState, formData: FormData): Promise<LeadState> {
  const ip = clientIp(await headers());
  const env = getServerEnv();
  return createLead(readLeadForm(formData, ip), {
    repo: serviceLeadRepository(),
    rateLimit: checkRateLimit,
    // Aviso à clínica (E6): envio do ambiente e settings dos e-mails.
    onCreated: (event) =>
      notifyLead(event, {
        mailer: createMailer(env),
        settings: () => emailSettings(),
        siteUrl: env.NEXT_PUBLIC_SITE_URL,
        now: () => new Date(),
      }),
  });
}
