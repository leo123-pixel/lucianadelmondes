import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Cancelar } from "@/components/booking/cancelar";
import { AvisoLink, MolduraLink } from "@/components/booking/moldura-link";
import type { CargaHorarios } from "@/components/booking/horario-step";
import { Reagendar } from "@/components/booking/reagendar";
import { DEFAULT_WHATSAPP_MESSAGE, whatsappHref } from "@/content/whatsapp";
import { BOOKING_COPY } from "@/lib/booking/book";
import { getFreeTimes } from "@/lib/booking/free-times";
import { LINK_COPY, type LinkView, deadlineMessage, readBookingLink } from "@/lib/booking/link";
import { serviceAgendaReader, serviceLinkRepository } from "@/lib/booking/repository";
import { getServerEnv } from "@/env";
import { getPublicSettings } from "@/lib/settings";

export const instant = false;

// O link é pessoal: fora dos buscadores (BK-06, AC 9).
export const metadata: Metadata = {
  title: "Seu agendamento | Plenitude Centro Auditivo",
  robots: { index: false, follow: false },
};

type Params = Promise<{ token: string }>;

/** O token como veio na URL; um `%` malformado vira um token que não confere. */
function lerToken(bruto: string) {
  try {
    return decodeURIComponent(bruto);
  } catch {
    return "";
  }
}

/**
 * `/agendamento/<token>` (BK-06): o link do e-mail. Assinatura errada ou hash sem linha
 * dá 404; link vencido, usado, cancelado ou dentro do prazo mostra só a mensagem; senão,
 * reagendar ou cancelar conforme o token. Nada do paciente aparece aqui.
 */
export default async function LinkAgendamento({ params }: { params: Params }) {
  await connection();
  const [{ token: bruto }, settings] = await Promise.all([params, getPublicSettings()]);
  const token = lerToken(bruto);
  const whatsapp = whatsappHref(settings.whatsapp, DEFAULT_WHATSAPP_MESSAGE);
  const secret = getServerEnv().BOOKING_TOKEN_SECRET;

  let view: LinkView | null = null;
  try {
    view = await readBookingLink(token, {
      repo: serviceLinkRepository(),
      secret,
    });
  } catch (error) {
    console.error("link: não foi possível ler o agendamento", error);
  }

  if (!view) {
    return (
      <MolduraLink titulo="Seu agendamento">
        <AvisoLink mensagem={BOOKING_COPY.error} whatsappHref={whatsapp} />
      </MolduraLink>
    );
  }
  if (view.kind === "invalid") notFound();
  if (view.kind === "expired" || view.kind === "deadline") {
    const mensagem = view.kind === "expired" ? LINK_COPY.expired : deadlineMessage(view.hours);
    return (
      <MolduraLink titulo="Seu agendamento">
        <AvisoLink mensagem={mensagem} whatsappHref={whatsapp} />
      </MolduraLink>
    );
  }

  if (view.kind === "cancel") {
    return (
      <MolduraLink titulo="Cancelar o agendamento">
        <Cancelar token={token} appointment={view.appointment} />
      </MolduraLink>
    );
  }

  let carga: CargaHorarios;
  try {
    const { days } = await getFreeTimes(view.appointment.typeSlug, {
      reader: serviceAgendaReader(),
    });
    carga = { status: "pronto", days };
  } catch (error) {
    console.error("link: agenda indisponível", error);
    carga = { status: "erro" };
  }
  return (
    <MolduraLink titulo="Mudar o horário">
      <Reagendar
        token={token}
        appointment={view.appointment}
        carga={carga}
        whatsappHref={whatsapp}
      />
    </MolduraLink>
  );
}
