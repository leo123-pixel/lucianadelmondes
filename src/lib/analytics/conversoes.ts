/**
 * Conversões dos formulários (CV-01, AC 3 e 4): só depois do envio com sucesso, uma vez
 * por envio. Os parâmetros são a página, o tipo, o modelo e os `utm_*` do endereço; nunca
 * os dados da pessoa.
 */
import { UTM_KEYS } from "@/lib/leads/form";
import { track } from "./track";

/** Os `utm_*` recebidos da página, completados pelos do endereço aberto. */
function utmDoEndereco(utm: Record<string, string> = {}) {
  const busca = new URLSearchParams(location.search);
  const saida: Record<string, string> = {};
  for (const chave of UTM_KEYS) {
    const valor = utm[chave] || busca.get(chave) || "";
    if (valor) saida[chave] = valor.slice(0, 200);
  }
  return saida;
}

/** O `?modelo=` do endereço aberto, quando houver. */
export function modeloDoEndereco() {
  return new URLSearchParams(location.search).get("modelo") ?? "";
}

/** Agendamento concluído, pela agenda ou pelo cartão das landings. */
export function registrarAgendamento({
  tipo,
  model,
  utm,
}: {
  tipo: string;
  model?: string | undefined;
  utm?: Record<string, string> | undefined;
}) {
  const params = {
    path: location.pathname,
    tipo,
    model: model || undefined,
    ...utmDoEndereco(utm),
  };
  track("booking_completed", params);
  track("form_submitted", { form: "agendamento", ...params });
}

/** Pedido de informação de aparelho enviado. */
export function registrarPedidoDeAparelho({
  model,
  utm,
}: {
  model?: string | undefined;
  utm?: Record<string, string> | undefined;
}) {
  const params = { path: location.pathname, model: model || undefined, ...utmDoEndereco(utm) };
  track("hearing_aid_lead", params);
  track("form_submitted", { form: "aparelho", ...params });
}
