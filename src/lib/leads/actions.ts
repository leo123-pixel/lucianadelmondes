"use server";

import { headers } from "next/headers";
import { checkRateLimit, clientIp } from "@/lib/security/rate-limit";
import { type LeadState, createLead } from "./create-lead";
import { readLeadForm } from "./form";
import { serviceLeadRepository } from "./repository";

/** Server Action do formulário de lead: funciona com e sem JavaScript (AP-04, AC 10). */
export async function submitLead(_prev: LeadState, formData: FormData): Promise<LeadState> {
  const ip = clientIp(await headers());
  return createLead(readLeadForm(formData, ip), {
    repo: serviceLeadRepository(),
    rateLimit: checkRateLimit,
  });
}
