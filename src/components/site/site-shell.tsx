import { connection } from "next/server";
import { type ReactNode, Suspense } from "react";
import { SITE } from "@/content/site";
import { getPublicSettings } from "@/lib/settings";
import { Header } from "./header";
import { SiteFooter } from "./site-footer";
import { WhatsAppButton } from "./whatsapp-button";

/** Botão do WhatsApp com o número de `settings`, lido na requisição. */
async function SiteWhatsApp() {
  await connection();
  const settings = await getPublicSettings();
  return <WhatsAppButton phone={settings.whatsapp} />;
}

/** WhatsApp flutuante com o número de `settings` (RF-01): site, 404 e landings. */
export function FloatingWhatsApp() {
  return (
    <Suspense fallback={<WhatsAppButton phone={SITE.whatsapp} />}>
      <SiteWhatsApp />
    </Suspense>
  );
}

/**
 * Moldura de toda página do site (PG-01 AC1): Header, conteúdo, rodapé completo e o
 * WhatsApp flutuante. O layout do grupo `(site)` e a página 404 usam esta moldura.
 */
export function SiteShell({ children }: { children: ReactNode }) {
  return (
    <>
      <Header />
      <main id="conteudo">{children}</main>
      <SiteFooter />
      <FloatingWhatsApp />
    </>
  );
}
