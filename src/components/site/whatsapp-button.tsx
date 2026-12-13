"use client";

import { usePathname } from "next/navigation";
import { whatsappHref, whatsappMessageFor } from "@/content/whatsapp";
import { track } from "@/lib/analytics/track";

type WhatsAppButtonProps = {
  /** Só dígitos, com DDI (settings.whatsapp). */
  phone: string;
  /**
   * Mensagem explícita (na página do modelo, com o nome do aparelho). Sem ela, a
   * mensagem do caminho atual em content/whatsapp.ts, ou a padrão.
   */
  message?: string;
};

/** Página de um modelo (`/aparelhos-auditivos/<slug>`), fora a de apps e acessórios. */
export function isModelPath(pathname: string | null | undefined) {
  const match = /^\/aparelhos-auditivos\/([^/]+)\/?$/.exec(pathname ?? "");
  return !!match && match[1] !== "apps-e-acessorios";
}

/**
 * Botão flutuante em todas as páginas. É um link comum: funciona sem JavaScript. Na página
 * de um modelo, o do layout não aparece: a página desenha o seu, com a mensagem que cita o
 * aparelho (AP-03, AC 6). `usePathname` também roda no servidor.
 */
export function WhatsAppButton({ phone, message }: WhatsAppButtonProps) {
  const pathname = usePathname();
  if (message === undefined && isModelPath(pathname)) return null;
  const text = message ?? whatsappMessageFor(pathname);

  return (
    <a
      href={whatsappHref(phone, text)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Conversar no WhatsApp"
      onClick={() => track("whatsapp_click", { path: pathname })}
      className="anim-pulso fixed right-5 bottom-5 z-50 flex size-[62px] items-center justify-center rounded-full bg-ouro text-grafite transition-colors hover:bg-ouro-luz focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ouro md:right-7 md:bottom-7"
      data-whatsapp=""
    >
      <svg width="28" height="28" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
        <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21h.01c5.46 0 9.91-4.45 9.91-9.91A9.85 9.85 0 0 0 12.04 2Zm0 18.15h-.01a8.23 8.23 0 0 1-4.19-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.2 8.2 0 0 1-1.26-4.38c0-4.54 3.7-8.23 8.25-8.23a8.2 8.2 0 0 1 8.23 8.24c0 4.54-3.7 8.23-8.23 8.23Zm4.52-6.16c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.13-.16.24-.64.8-.78.97-.14.17-.29.19-.54.06a6.74 6.74 0 0 1-3.37-2.95c-.25-.44.25-.41.73-1.36.08-.17.04-.31-.02-.43-.06-.13-.56-1.35-.77-1.85-.2-.48-.41-.42-.56-.42h-.48a.92.92 0 0 0-.67.31c-.23.25-.87.85-.87 2.07 0 1.22.89 2.4 1.01 2.57.13.16 1.75 2.67 4.24 3.74 1.58.68 2.2.74 2.99.62.48-.07 1.47-.6 1.68-1.18.21-.58.21-1.08.14-1.18-.06-.11-.22-.17-.47-.29Z" />
      </svg>
    </a>
  );
}
