import type { Page } from "@playwright/test";

/**
 * As ferramentas de medição no e2e (E13): nenhum pedido sai para o Google nem para o Meta.
 * Os scripts `gtag.js` e `fbevents.js` são trocados por imitações que fazem os mesmos
 * pedidos de envio (GA4 `g/collect`, Google Ads `pagead/conversion`, Meta `tr`), também
 * interceptados e anotados, para o teste ler o que cada ferramenta receberia.
 */
export const HOSTS_DAS_FERRAMENTAS =
  /^https:\/\/([a-z0-9-]+\.)*(googletagmanager\.com|google-analytics\.com|googleadservices\.com|doubleclick\.net|google\.com|facebook\.com|facebook\.net|wa\.me)\//;

/** Imitação do gtag.js: lê as chamadas do dataLayer e faz os pedidos de envio. */
const GTAG = `(() => {
  const dl = (window.dataLayer = window.dataLayer || []);
  const configs = {};
  const enviar = (url) => fetch(url, { mode: "no-cors", keepalive: true }).catch(() => {});
  const tratar = (args) => {
    const a = Array.from(args);
    if (a[0] === "config") {
      configs[a[1]] = a[2] || {};
      // Como o gtag.js: sem \`send_page_view: false\`, o config manda a visita sozinho.
      if (configs[a[1]].send_page_view !== false && String(a[1]).startsWith("G-"))
        tratar(["event", "page_view", { send_to: a[1], automatico: "config" }]);
      return;
    }
    if (a[0] !== "event") return;
    const nome = a[1];
    const params = a[2] || {};
    const destinos = params.send_to ? [params.send_to] : Object.keys(configs);
    for (const destino of destinos) {
      const tid = String(destino).split("/")[0];
      if (!configs[tid] || window["ga-disable-" + tid]) continue;
      const p = new URLSearchParams();
      for (const [k, v] of Object.entries(params)) if (k !== "send_to") p.set("ep." + k, String(v));
      p.set("en", nome);
      if (tid.startsWith("G-")) {
        p.set("tid", tid);
        enviar("https://www.google-analytics.com/g/collect?" + p);
      } else if (tid.startsWith("AW-")) {
        p.set("send_to", destino);
        enviar("https://www.googleadservices.com/pagead/conversion/" + tid.slice(3) + "/?" + p);
      }
    }
  };
  const ehChamada = (x) => x && typeof x === "object" && typeof x.length === "number";
  for (const x of dl.slice()) if (ehChamada(x)) tratar(x);
  const push = dl.push.bind(dl);
  dl.push = (...itens) => { for (const x of itens) if (ehChamada(x)) tratar(x); return push(...itens); };
})();`;

/** Imitação do fbevents.js: atende a fila do fbq e faz os pedidos de envio. */
const FBEVENTS = `(() => {
  const fbq = window.fbq;
  if (!fbq) return;
  let pixel = "";
  const enviar = (url) => fetch(url, { mode: "no-cors", keepalive: true }).catch(() => {});
  fbq.callMethod = (...a) => {
    if (a[0] === "init") {
      pixel = a[1];
      // Como o fbevents.js: sem \`fbq.disablePushState\`, cada pushState manda um PageView.
      if (!fbq.disablePushState) {
        const push = history.pushState.bind(history);
        history.pushState = (...x) => {
          push(...x);
          enviar("https://www.facebook.com/tr/?" + new URLSearchParams({ id: pixel, ev: "PageView", automatico: "pushState" }));
        };
      }
      return;
    }
    if (a[0] !== "track" && a[0] !== "trackCustom") return;
    const p = new URLSearchParams({ id: pixel, ev: a[1] });
    for (const [k, v] of Object.entries(a[2] || {})) p.set("cd[" + k + "]", String(v));
    enviar("https://www.facebook.com/tr/?" + p);
  };
  const fila = fbq.queue || [];
  fbq.queue = [];
  for (const a of fila) fbq.callMethod(...a);
})();`;

export type Pedido = { url: URL; host: string };

/**
 * Intercepta as ferramentas. `scripts: "imitar"` serve as imitações; `"bloquear"` derruba
 * os scripts, como um bloqueador de anúncios. Devolve a lista viva dos pedidos feitos.
 */
export async function interceptarFerramentas(
  page: Page,
  { scripts = "imitar" }: { scripts?: "imitar" | "bloquear" } = {},
) {
  const pedidos: Pedido[] = [];
  await page.route(HOSTS_DAS_FERRAMENTAS, async (route) => {
    const url = new URL(route.request().url());
    pedidos.push({ url, host: url.hostname });
    const ehGtag = url.hostname.endsWith("googletagmanager.com") && url.pathname === "/gtag/js";
    const ehFbevents =
      url.hostname === "connect.facebook.net" && url.pathname.endsWith("/fbevents.js");
    if ((ehGtag || ehFbevents) && scripts === "imitar") {
      await route.fulfill({
        status: 200,
        contentType: "application/javascript",
        body: ehGtag ? GTAG : FBEVENTS,
      });
    } else if (ehGtag || ehFbevents) {
      await route.abort("blockedbyclient");
    } else if (url.hostname === "wa.me") {
      await route.abort("blockedbyclient");
    } else {
      await route.fulfill({ status: 204, body: "" });
    }
  });
  return pedidos;
}

/** Os envios ao GA4 (`en` = evento; `ep.*` = parâmetros). */
export const enviosGa4 = (pedidos: Pedido[]) =>
  pedidos
    .filter((p) => p.host === "www.google-analytics.com" && p.url.pathname === "/g/collect")
    .map((p) => Object.fromEntries(p.url.searchParams));

/** Os envios ao Google Ads. */
export const enviosAds = (pedidos: Pedido[]) =>
  pedidos
    .filter((p) => p.host === "www.googleadservices.com")
    .map((p) => Object.fromEntries(p.url.searchParams));

/** Os envios ao Meta Pixel (`ev` = evento; `cd[...]` = parâmetros). */
export const enviosMeta = (pedidos: Pedido[]) =>
  pedidos
    .filter((p) => p.host === "www.facebook.com" && p.url.pathname === "/tr/")
    .map((p) => Object.fromEntries(p.url.searchParams));
