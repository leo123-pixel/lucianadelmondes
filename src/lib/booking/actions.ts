"use server";

import { headers } from "next/headers";
import { getServerEnv } from "@/env";
import { createMailer } from "@/lib/email/mailer";
import {
  type NotifyDeps,
  notifyBooked,
  notifyCancelled,
  notifyRescheduled,
} from "@/lib/notifications/notify";
import { emailSettings } from "@/lib/notifications/settings";
import { checkRateLimit, clientIp } from "@/lib/security/rate-limit";
import { type BookingState, bookAppointment } from "./book";
import { BOOKING_FIELDS, readBookingForm, text } from "./form";
import { getFreeTimes } from "./free-times";
import { type LinkActionState, type LinkDeps, cancelByLink, rescheduleByLink } from "./link";
import { serviceAgendaReader, serviceBookingRepository, serviceLinkRepository } from "./repository";

const freeTimes = (typeSlug: string) => getFreeTimes(typeSlug, { reader: serviceAgendaReader() });

/** Envio do ambiente (Resend ou Mailpit), settings dos e-mails e a base dos links (E6). */
function notifyDeps(): NotifyDeps {
  const env = getServerEnv();
  return {
    mailer: createMailer(env),
    settings: () => emailSettings(),
    siteUrl: env.NEXT_PUBLIC_SITE_URL,
    now: () => new Date(),
  };
}

function linkDeps(): LinkDeps {
  const notify = notifyDeps();
  return {
    repo: serviceLinkRepository(),
    secret: getServerEnv().BOOKING_TOKEN_SECRET,
    freeTimes,
    onRescheduled: (event) => notifyRescheduled(event, notify),
    onCancelled: (event) => notifyCancelled(event, notify),
  };
}

/** Server Action do agendamento (BK-04): funciona com e sem JavaScript. */
export async function submitBooking(
  _prev: BookingState,
  formData: FormData,
): Promise<BookingState> {
  const ip = clientIp(await headers());
  const notify = notifyDeps();
  return bookAppointment(readBookingForm(formData, ip), {
    repo: serviceBookingRepository(),
    freeTimes,
    rateLimit: checkRateLimit,
    secret: getServerEnv().BOOKING_TOKEN_SECRET,
    onBooked: (event) => notifyBooked(event, notify),
  });
}

/** Novo horário pelo link de reagendar (BK-06). */
export async function submitReschedule(
  _prev: LinkActionState,
  formData: FormData,
): Promise<LinkActionState> {
  return rescheduleByLink(
    text(formData, BOOKING_FIELDS.token).trim(),
    text(formData, BOOKING_FIELDS.startsAt).trim(),
    linkDeps(),
  );
}

/** Cancelamento pelo link de cancelar (BK-06). */
export async function submitCancel(
  _prev: LinkActionState,
  formData: FormData,
): Promise<LinkActionState> {
  return cancelByLink(text(formData, BOOKING_FIELDS.token).trim(), linkDeps());
}
