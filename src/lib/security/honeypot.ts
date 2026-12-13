/**
 * Campo-armadilha dos formulários públicos (lead agora; agendamento e login depois).
 * Fica fora da tela e da leitura de tela, com `autocomplete="off"` e `tabIndex={-1}`
 * para o preenchimento automático não o tocar; quem o preenche é robô.
 */
export const HONEYPOT_FIELD = "website";

/** Verdadeiro quando o campo-armadilha chegou com qualquer coisa além de espaço. */
export function isBot(formData: FormData): boolean {
  const value = formData.get(HONEYPOT_FIELD);
  return typeof value === "string" ? value.trim().length > 0 : value !== null;
}
