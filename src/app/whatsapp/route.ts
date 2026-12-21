import { NextResponse } from "next/server";
import { DEFAULT_WHATSAPP_MESSAGE, whatsappHref } from "@/content/whatsapp";
import { getPublicSettings } from "@/lib/settings";

/**
 * Agendamento pelo WhatsApp: os botões de agendar apontam para cá, e o número vem de
 * `settings` na hora do clique (nunca de content/site.ts). Fora do sitemap e do índice.
 */
export async function GET() {
  const settings = await getPublicSettings();
  const response = NextResponse.redirect(
    whatsappHref(settings.whatsapp, DEFAULT_WHATSAPP_MESSAGE),
    302,
  );
  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  response.headers.set("Cache-Control", "no-store");
  return response;
}
