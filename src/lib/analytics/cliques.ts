/**
 * Cliques em WhatsApp e telefone em todo o site (CV-01, AC 1 e 2), por um único ouvinte no
 * documento: cobre os links de qualquer componente, inclusive os do servidor, e conta cada
 * clique uma vez.
 */
import { type AnalyticsEvent, type AnalyticsParams, track } from "./track";

/** `https://wa.me/<número>`: um contato com a clínica. Sem número (compartilhar), não é. */
const WHATSAPP = /^https:\/\/wa\.me\/(\d+)(?:[/?#]|$)/;

/** A linha pelo número: 11 dígitos nacionais = celular, 10 = fixo (sem o +55). */
export function linhaDoTelefone(href: string): "mobile" | "landline" | undefined {
  let digitos = href.replace(/^tel:/i, "").replace(/\D/g, "");
  if ((digitos.length === 12 || digitos.length === 13) && digitos.startsWith("55")) {
    digitos = digitos.slice(2);
  }
  if (digitos.length === 11) return "mobile";
  if (digitos.length === 10) return "landline";
  return undefined;
}

/** O evento de um link, ou `null` quando o link não é contato. */
export function eventoDoLink(
  href: string,
  path: string,
): { evento: AnalyticsEvent; params: AnalyticsParams } | null {
  // `/whatsapp` é o atalho de agendar, que redireciona para o WhatsApp da clínica.
  if (WHATSAPP.test(href) || href === "/whatsapp")
    return { evento: "whatsapp_click", params: { path } };
  if (/^tel:/i.test(href)) {
    const line = linhaDoTelefone(href);
    return { evento: "phone_click", params: line ? { path, line } : { path } };
  }
  return null;
}

/** Escuta os cliques do documento e registra os de contato. Devolve a função que para. */
export function ouvirCliques(doc: Document = document): () => void {
  const aoClicar = (e: Event) => {
    const alvo = e.target instanceof Element ? e.target.closest("a[href]") : null;
    if (!alvo) return;
    const achado = eventoDoLink(alvo.getAttribute("href") ?? "", location.pathname);
    if (achado) track(achado.evento, achado.params);
  };
  doc.addEventListener("click", aoClicar, true);
  return () => doc.removeEventListener("click", aoClicar, true);
}
