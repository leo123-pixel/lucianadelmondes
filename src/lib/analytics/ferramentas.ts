/**
 * Ferramentas de medição (CK-02, CV-01): GA4 e Google Ads pelo `gtag.js`, Meta Pixel pelo
 * `fbevents.js`. Nada carrega nem é chamado sem o aceite da categoria (Estatística = GA4;
 * Marketing = Meta Pixel e Google Ads) e sem o código da ferramenta. Retirar o aceite para
 * os envios daquela categoria a partir daquele momento.
 */
import type { Categorias } from "@/lib/consent/consentimento";
import { lerConsentimento } from "@/lib/consent/consentimento";

export type EventoDeConversao =
  "whatsapp_click" | "phone_click" | "booking_completed" | "hearing_aid_lead" | "form_submitted";

export type Parametros = Record<string, string | number | boolean | undefined>;

export type Ids = {
  ga4?: string | undefined;
  meta?: string | undefined;
  ads?: string | undefined;
  /** Rótulo de conversão do Google Ads por evento; sem rótulo, o evento não vai ao Ads. */
  rotulosAds?: Partial<Record<EventoDeConversao, string | undefined>>;
};

type Gtag = (...args: unknown[]) => void;
type Fbq = ((...args: unknown[]) => void) & {
  queue?: unknown[][];
  disablePushState?: boolean;
  callMethod?: (...args: unknown[]) => void;
  push?: unknown;
  loaded?: boolean;
  version?: string;
};

declare global {
  interface Window {
    gtag?: Gtag;
    fbq?: Fbq;
    _fbq?: Fbq;
  }
}

const vazio = (v: string | undefined) => (v && v.trim() ? v.trim() : undefined);

/**
 * Os códigos do ambiente. Cada `process.env.NEXT_PUBLIC_*` aparece por extenso porque o
 * Next só embute no navegador as variáveis escritas assim.
 */
export function idsDoAmbiente(): Ids {
  return {
    ga4: vazio(process.env.NEXT_PUBLIC_GA4_ID),
    meta: vazio(process.env.NEXT_PUBLIC_META_PIXEL_ID),
    ads: vazio(process.env.NEXT_PUBLIC_GOOGLE_ADS_ID),
    rotulosAds: {
      whatsapp_click: vazio(process.env.NEXT_PUBLIC_GOOGLE_ADS_LABEL_WHATSAPP_CLICK),
      phone_click: vazio(process.env.NEXT_PUBLIC_GOOGLE_ADS_LABEL_PHONE_CLICK),
      booking_completed: vazio(process.env.NEXT_PUBLIC_GOOGLE_ADS_LABEL_BOOKING_COMPLETED),
      hearing_aid_lead: vazio(process.env.NEXT_PUBLIC_GOOGLE_ADS_LABEL_HEARING_AID_LEAD),
      form_submitted: vazio(process.env.NEXT_PUBLIC_GOOGLE_ADS_LABEL_FORM_SUBMITTED),
    },
  };
}

/** Eventos padrão do Meta; `form_submitted` vai como evento personalizado. */
const META: Record<EventoDeConversao, ["track" | "trackCustom", string]> = {
  whatsapp_click: ["track", "Contact"],
  phone_click: ["track", "Contact"],
  booking_completed: ["track", "Schedule"],
  hearing_aid_lead: ["track", "Lead"],
  form_submitted: ["trackCustom", "FormSubmitted"],
};

/** Chaves que carregam dado pessoal: nome, telefone, e-mail, WhatsApp. */
const CHAVE_PESSOAL =
  /(^|_|-)(nome|name|phone|telefone|tel|celular|fone|e_?-?mail|whatsapp|zap)(_|-|$)/i;
const PARECE_EMAIL = /[^\s@]+@[^\s@]+\.[^\s@]+/;
/** Dez dígitos ou mais (DDD e número), com ou sem separadores: um telefone. */
const PARECE_TELEFONE = /(?:\+?\d[\s().-]*){10,}/;
/**
 * Nos `utm_*`, só dígitos seguidos são o código da campanha (o `{campaignid}` do Google Ads
 * tem 10 a 11 dígitos) e ficam; telefone ali é o escrito como telefone: com `+`, parênteses,
 * espaço ou hífen entre os dígitos.
 */
const TELEFONE_ESCRITO = /(?:\+\s*\d|\(\s*\d{2}\s*\)|\d[\s-]+\d)/;
const ehUtm = (chave: string) => /^utm_/i.test(chave);

function pareceDadoPessoal(chave: string, valor: string) {
  if (PARECE_EMAIL.test(valor)) return true;
  if (!PARECE_TELEFONE.test(valor)) return false;
  return ehUtm(chave) ? TELEFONE_ESCRITO.test(valor) : true;
}

/** Os parâmetros sem nome, telefone, e-mail e WhatsApp (CV-01, AC 8) e sem valores vazios. */
export function parametrosSeguros(
  params: Parametros = {},
): Record<string, string | number | boolean> {
  const seguros: Record<string, string | number | boolean> = {};
  for (const [chave, valor] of Object.entries(params)) {
    if (valor === undefined || valor === "") continue;
    if (CHAVE_PESSOAL.test(chave)) continue;
    if (typeof valor === "string" && pareceDadoPessoal(chave, valor)) continue;
    seguros[chave] = valor;
  }
  return seguros;
}

/**
 * O link pessoal de reagendar e cancelar (`/agendamento/<token>`): o endereço leva o token,
 * então ali nenhuma ferramenta carrega e nada é mandado (Edge Cases, C42). O painel
 * (`/admin`) também: só cookies necessários, nenhuma medição (AU-04, AC 3).
 */
export function ehRotaPessoal(
  caminho: string = typeof location === "undefined" ? "" : location.pathname,
) {
  return (
    caminho.startsWith("/agendamento/") || caminho === "/admin" || caminho.startsWith("/admin/")
  );
}

// Estado desta aba: o que já foi carregado e configurado.
let googleCarregado = false;
let metaCarregado = false;
const configurados = new Set<string>();

function anexarScript(src: string) {
  const script = document.createElement("script");
  script.async = true;
  script.src = src;
  // Bloqueador de anúncios ou rede fora: a página segue, sem erro (Edge Cases).
  script.onerror = () => {};
  document.head.appendChild(script);
}

function prepararGoogle(idDoScript: string) {
  if (googleCarregado) return;
  googleCarregado = true;
  window.dataLayer ??= [];
  window.gtag = function gtag() {
    // O gtag.js lê o objeto `arguments`, não um array.
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer!.push(arguments as unknown as Record<string, unknown>);
  };
  window.gtag("js", new Date());
  anexarScript(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(idDoScript)}`);
}

function configurarGoogle(id: string) {
  if (configurados.has(id)) return;
  configurados.add(id);
  // A visita sai à parte, a cada rota (CK-02, AC 5).
  window.gtag?.("config", id, { send_page_view: false });
}

function prepararMeta(id: string) {
  if (metaCarregado) return;
  metaCarregado = true;
  const fbq = ((...args: unknown[]) => {
    if (fbq.callMethod) fbq.callMethod(...args);
    else fbq.queue!.push(args);
  }) as Fbq;
  fbq.push = fbq;
  fbq.loaded = true;
  fbq.version = "2.0";
  fbq.queue = [];
  // Antes do `init`: o fbevents.js não manda visita sozinho a cada `pushState` (a visita
  // sai só pela `Medicao`, uma por rota, e para quando o aceite é retirado) e não lê os
  // campos dos formulários (configuração automática), que levariam e-mail e telefone.
  fbq.disablePushState = true;
  window.fbq = fbq;
  window._fbq ??= fbq;
  fbq("set", "autoConfig", false, id);
  fbq("init", id);
  anexarScript("https://connect.facebook.net/en_US/fbevents.js");
}

/** Cookies das ferramentas, apagados quando o aceite é retirado. */
const COOKIES_DAS_FERRAMENTAS = { estatistica: /^_ga(_|$)/, marketing: /^(_fbp|_fbc|_gcl_)/ };

function apagarCookies(padrao: RegExp) {
  if (typeof document === "undefined" || !document.cookie) return;
  const host = location.hostname;
  const partes = host.split(".");
  const dominios = ["", host, ...partes.slice(1).map((_, i) => `.${partes.slice(i).join(".")}`)];
  for (const par of document.cookie.split(";")) {
    const nome = par.split("=")[0]?.trim() ?? "";
    if (!padrao.test(nome)) continue;
    for (const d of dominios) {
      document.cookie = `${nome}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${d ? `; domain=${d}` : ""}`;
    }
  }
}

/**
 * Carrega as ferramentas das categorias aceitas que têm código, na página aberta, sem
 * recarregar. Categoria recusada: nada carrega; se já tinha carregado, o GA4 é desligado e
 * os envios param (eles conferem a escolha a cada chamada).
 */
export function carregarFerramentas(escolha: Categorias | null, ids: Ids = idsDoAmbiente()) {
  if (typeof window === "undefined") return;
  if (ehRotaPessoal()) {
    // Ferramenta já carregada antes, numa navegação sem recarregar: o GA4 fica desligado.
    if (ids.ga4) (window as unknown as Record<string, boolean>)[`ga-disable-${ids.ga4}`] = true;
    if (ids.ads) (window as unknown as Record<string, boolean>)[`ga-disable-${ids.ads}`] = true;
    return;
  }
  const ga4 = !!escolha?.estatistica && !!ids.ga4;
  const ads = !!escolha?.marketing && !!ids.ads;
  const meta = !!escolha?.marketing && !!ids.meta;

  // Opção oficial do GA4 para não mandar nada daquele código.
  if (ids.ga4) (window as unknown as Record<string, boolean>)[`ga-disable-${ids.ga4}`] = !ga4;
  if (ids.ads) (window as unknown as Record<string, boolean>)[`ga-disable-${ids.ads}`] = !ads;
  if (!escolha?.estatistica) apagarCookies(COOKIES_DAS_FERRAMENTAS.estatistica);
  if (!escolha?.marketing) apagarCookies(COOKIES_DAS_FERRAMENTAS.marketing);

  if (ga4 || ads) {
    prepararGoogle((ga4 ? ids.ga4 : ids.ads)!);
    if (ga4) configurarGoogle(ids.ga4!);
    if (ads) configurarGoogle(ids.ads!);
  }
  if (meta) prepararMeta(ids.meta!);
}

type Aceite = { escolha: Categorias | null; ids: Ids };

function aceites({ escolha, ids }: Aceite) {
  return {
    ga4: !!escolha?.estatistica && !!ids.ga4 && googleCarregado && !!window.gtag,
    ads: !!escolha?.marketing && !!ids.ads && googleCarregado && !!window.gtag,
    meta: !!escolha?.marketing && !!ids.meta && metaCarregado && !!window.fbq,
  };
}

/**
 * Manda a visita da página às ferramentas aceitas. `so` limita às categorias que acabaram
 * de ser aceitas, para não repetir a visita nas que já estavam.
 */
export function enviarVisita(
  caminho: string,
  escolha: Categorias | null = lerConsentimento(),
  ids: Ids = idsDoAmbiente(),
  so?: Partial<Categorias>,
) {
  if (typeof window === "undefined") return;
  if (ehRotaPessoal() || ehRotaPessoal(caminho)) return;
  carregarFerramentas(escolha, ids);
  const a = aceites({ escolha, ids });
  if (a.ga4 && (!so || so.estatistica)) {
    window.gtag!("event", "page_view", {
      send_to: ids.ga4,
      page_path: caminho,
      page_location: location.origin + caminho,
      page_title: document.title,
    });
  }
  if (a.meta && (!so || so.marketing)) window.fbq!("track", "PageView");
}

/**
 * Manda um evento às ferramentas aceitas (CV-01, AC 5 e 6): ao GA4 com o mesmo nome e
 * parâmetros; ao Meta só o evento, `Contact`, `Schedule`, `Lead` ou `FormSubmitted`, sem
 * parâmetro nenhum (tipo de atendimento ou modelo ligado ao cookie do Meta pode ser dado de
 * saúde); ao Google Ads só quando o evento tem rótulo de conversão. Nunca com dado pessoal.
 */
export function enviarEvento(
  evento: EventoDeConversao,
  params: Parametros = {},
  escolha: Categorias | null = lerConsentimento(),
  ids: Ids = idsDoAmbiente(),
) {
  if (typeof window === "undefined") return;
  if (ehRotaPessoal()) return;
  carregarFerramentas(escolha, ids);
  const a = aceites({ escolha, ids });
  const seguros = parametrosSeguros(params);
  if (a.ga4) window.gtag!("event", evento, { ...seguros, send_to: ids.ga4 });
  if (a.meta) {
    const [metodo, nome] = META[evento];
    window.fbq!(metodo, nome);
  }
  const rotulo = ids.rotulosAds?.[evento];
  if (a.ads && rotulo) window.gtag!("event", "conversion", { send_to: `${ids.ads}/${rotulo}` });
}

/** Só para os testes: volta ao estado de uma página nova. */
export function _reiniciarFerramentas() {
  googleCarregado = false;
  metaCarregado = false;
  configurados.clear();
  delete window.gtag;
  delete window.fbq;
  delete window._fbq;
  for (const s of document.querySelectorAll(
    'script[src*="googletagmanager.com"], script[src*="connect.facebook.net"]',
  )) {
    s.remove();
  }
}
