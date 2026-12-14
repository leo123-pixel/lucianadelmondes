import { connection } from "next/server";
import { DEFAULT_WHATSAPP_MESSAGE, whatsappHref } from "@/content/whatsapp";
import { LINK_COPY } from "@/lib/booking/link";
import { getPublicSettings } from "@/lib/settings";
import { AvisoLink, MolduraLink } from "./moldura-link";

/** O aviso do link com assinatura errada ou hash sem linha (BK-06, AC 5). */
export async function LinkInvalido() {
  await connection();
  const settings = await getPublicSettings();
  return (
    <MolduraLink titulo="Seu agendamento">
      <AvisoLink
        mensagem={LINK_COPY.invalid}
        whatsappHref={whatsappHref(settings.whatsapp, DEFAULT_WHATSAPP_MESSAGE)}
      />
    </MolduraLink>
  );
}
