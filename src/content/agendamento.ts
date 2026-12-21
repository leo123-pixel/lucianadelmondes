/**
 * Para onde vão os botões de agendar. Por ora o agendamento é pelo WhatsApp da clínica:
 * `/whatsapp` lê o número em `settings` e redireciona com a mensagem de avaliação. A
 * agenda online (`/agendar`) fica pronta para depois.
 */
export const AGENDAR_HREF = "/whatsapp";

/** Fora do site, ou o atalho do WhatsApp: abre em nova aba, sem levar a página junto. */
export function isExternalHref(href: string) {
  return /^https?:\/\//.test(href) || href === AGENDAR_HREF;
}

/** Atributos de um link para fora do site. */
export function externalLinkProps(href: string) {
  return isExternalHref(href) ? { target: "_blank", rel: "noopener noreferrer" } : {};
}
