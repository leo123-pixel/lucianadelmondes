import type { Metadata } from "next";
import { headers } from "next/headers";
import { Suspense } from "react";
import { LinkInvalido } from "@/components/booking/link-invalido";
import { LandingShell } from "@/components/site/landing-shell";
import { NotFoundContent } from "@/components/site/not-found-content";
import { SiteShell } from "@/components/site/site-shell";
import { DEFAULT_WHATSAPP_MESSAGE } from "@/content/whatsapp";
import { LINK_INVALIDO_HEADER } from "@/lib/booking/link-exists";

export const metadata: Metadata = {
  title: "Página não encontrada · Plenitude Centro Auditivo",
  // A página de não encontrado nunca se indexa (SE-02, AC 5).
  robots: { index: false, follow: false },
};

/** O 404 do site, ou o do link de reagendar e cancelar quando o `proxy.ts` o marcou. */
async function Conteudo() {
  if ((await headers()).get(LINK_INVALIDO_HEADER)) {
    return (
      <LandingShell phoneLabel="Prefere conversar?">
        <LinkInvalido />
      </LandingShell>
    );
  }
  return (
    <SiteShell whatsappMessage={DEFAULT_WHATSAPP_MESSAGE}>
      <NotFoundContent />
    </SiteShell>
  );
}

/**
 * Caminho inexistente (PG-01 AC3): status 404. A mensagem do WhatsApp é a padrão, também
 * quando o endereço parece o de um modelo (o `proxy.ts` manda para cá o slug inativo). O
 * link de agendamento inválido também chega aqui pelo `proxy.ts` (BK-06, AC 5).
 */
export default function NotFound() {
  return (
    <Suspense fallback={null}>
      <Conteudo />
    </Suspense>
  );
}
