/**
 * Mensagem pré-preenchida do WhatsApp por página (PG-01 AC4). Caminhos fora do mapa
 * usam a padrão. As mensagens falam na voz do visitante.
 */

export const DEFAULT_WHATSAPP_MESSAGE =
  "Olá! Vim pelo site da Plenitude Centro Auditivo e gostaria de agendar uma avaliação auditiva.";

export const WHATSAPP_MESSAGES: Record<string, string> = {
  "/servicos/avaliacao-auditiva":
    "Olá! Vim pelo site da Plenitude Centro Auditivo e tenho dúvidas sobre a avaliação auditiva.",
  "/servicos/adaptacao-de-aparelho-auditivo":
    "Olá! Vim pelo site da Plenitude Centro Auditivo e gostaria de entender como funciona a adaptação de aparelho auditivo.",
  "/servicos/manutencao-e-acompanhamento":
    "Olá! Vim pelo site da Plenitude Centro Auditivo e gostaria de falar sobre manutenção e acompanhamento de aparelho auditivo.",
  "/servicos/tampoes-personalizados":
    "Olá! Vim pelo site da Plenitude Centro Auditivo e gostaria de saber sobre os tampões personalizados.",
};

/** A mensagem da página, ou a padrão. Ignora a barra final do caminho. */
export function whatsappMessageFor(pathname: string | null | undefined) {
  const path = (pathname ?? "/").replace(/(.)\/+$/, "$1");
  return WHATSAPP_MESSAGES[path] ?? DEFAULT_WHATSAPP_MESSAGE;
}

/** Link do WhatsApp com a mensagem pré-preenchida (RF-01). Serve ao servidor e ao cliente. */
export function whatsappHref(phone: string, message: string) {
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

/** Mensagem da página do modelo e do "Quero conhecer este aparelho" (AP-03, AC 5 e 6). */
export function modelWhatsappMessage(modelName: string) {
  return `Olá! Vim pelo site da Plenitude Centro Auditivo e gostaria de conhecer o aparelho ${modelName}.`;
}
