import type { Metadata } from "next";
import { NotFoundContent } from "@/components/site/not-found-content";
import { SiteShell } from "@/components/site/site-shell";
import { DEFAULT_WHATSAPP_MESSAGE } from "@/content/whatsapp";

export const metadata: Metadata = {
  title: "Página não encontrada · Plenitude Centro Auditivo",
};

/**
 * Caminho inexistente (PG-01 AC3): status 404. A mensagem do WhatsApp é a padrão, também
 * quando o endereço parece o de um modelo (o `proxy.ts` manda para cá o slug inativo).
 */
export default function NotFound() {
  return (
    <SiteShell whatsappMessage={DEFAULT_WHATSAPP_MESSAGE}>
      <NotFoundContent />
    </SiteShell>
  );
}
