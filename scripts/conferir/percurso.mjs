// Percorre o site publicado e confere os itens do lançamento (E14, LN-03). Só lê: todo
// pedido é GET, sem cookie nem formulário.
import { DOMINIO_OFICIAL } from "../../src/lib/seo/dominio.ts";
import { LANDINGS, PAGINAS_FIXAS } from "../../src/lib/seo/paginas.ts";
import {
  lerSitemap,
  marcadores,
  problemasDeIndexacao,
  problemasDoRobots,
  semIdentificacao,
  termosProibidos,
} from "./regras.mjs";

export const USO = "Uso: pnpm lancamento:conferir https://endereco-do-site";
export const LIMITE_MS = 15_000;
const AO_MESMO_TEMPO = 4;
const LOGIN = "/admin/login";
const INEXISTENTE = "/pagina-que-nao-existe-conferencia";

/** O endereço sem caminho nem barra final, ou `null` quando não é um `https://` válido. */
export function lerEndereco(texto) {
  const url = URL.parse(texto ?? "");
  if (!url || url.protocol !== "https:" || !url.hostname.includes(".")) return null;
  if (url.username || url.password) return null;
  return url.origin;
}

/** GET com limite de tempo e mais uma tentativa. Devolve a resposta lida ou o motivo da falha. */
async function ler(url, { buscar, limite }) {
  let motivo = "";
  for (let tentativa = 1; tentativa <= 2; tentativa++) {
    try {
      const resposta = await buscar(url, {
        method: "GET",
        redirect: "manual",
        headers: { "user-agent": "conferencia-do-site" },
        signal: AbortSignal.timeout(limite),
      });
      return {
        status: resposta.status,
        destino: resposta.headers.get("location"),
        robots: resposta.headers.get("x-robots-tag"),
        texto: await resposta.text(),
      };
    } catch (e) {
      motivo =
        e?.name === "TimeoutError"
          ? `não respondeu em ${Math.round(limite / 1000)} segundos, em duas tentativas`
          : "não foi possível abrir, em duas tentativas";
    }
  }
  return { falha: motivo };
}

/** `fn` sobre a lista, poucas de cada vez e na ordem. */
async function emGrupos(lista, fn) {
  const saida = [];
  for (let i = 0; i < lista.length; i += AO_MESMO_TEMPO) {
    saida.push(...(await Promise.all(lista.slice(i, i + AO_MESMO_TEMPO).map(fn))));
  }
  return saida;
}

const ehDesvio = (r) => r.status >= 300 && r.status < 400 && !!r.destino;

/** Os itens do lançamento, cada um com os problemas achados (nenhum: passou). */
export async function conferir(base, { buscar = fetch, limite = LIMITE_MS } = {}) {
  const abrir = (url) => ler(url, { buscar, limite });
  const oficial = base === DOMINIO_OFICIAL;
  const host = new URL(base).host;
  const itens = [];
  const item = (nome, problemas) => itens.push({ nome, problemas });
  const destinoDe = (r, de) => (r.destino ? (URL.parse(r.destino, de)?.href ?? r.destino) : "");

  const semS = await abrir(`http://${host}/`);
  item(
    "HTTPS",
    semS.falha
      ? [`http://${host}/: ${semS.falha}`]
      : ehDesvio(semS) && destinoDe(semS, `http://${host}/`).startsWith("https://")
        ? []
        : [`http://${host}/ não leva ao https`],
  );

  if (host.startsWith("www.")) {
    const de = `https://${host.slice(4)}/contato`;
    const r = await abrir(de);
    const certo = ehDesvio(r) && destinoDe(r, de) === `${base}/contato`;
    item(
      "Domínio sem www",
      r.falha ? [`${de}: ${r.falha}`] : certo ? [] : [`${de} não leva a ${base}/contato`],
    );
  } else {
    item("Domínio sem www (não se aplica a este endereço)", []);
  }

  const robots = await abrir(`${base}/robots.txt`);
  const mapa = await abrir(`${base}/sitemap.xml`);
  const sitemap =
    mapa.falha || mapa.status !== 200
      ? { caminhos: [], problemas: [mapa.falha ?? `respondeu ${mapa.status}`] }
      : lerSitemap(mapa.texto, base);

  const doGoogle = new Set([...PAGINAS_FIXAS, ...sitemap.caminhos]);
  const publicas = [...doGoogle, ...LANDINGS];
  const paginas = await emGrupos([...publicas, LOGIN], async (caminho) => ({
    caminho,
    ...(await abrir(`${base}${caminho}`)),
  }));
  const abertas = paginas.filter((p) => p.status === 200);
  const abertasPublicas = abertas.filter((p) => p.caminho !== LOGIN);
  const em = (lista, regra) =>
    lista.flatMap((p) => regra(p).map((problema) => `${p.caminho}: ${problema}`));

  item(
    `Páginas no ar (${paginas.length})`,
    em(paginas, (p) => (p.status === 200 ? [] : [p.falha ?? `respondeu ${p.status}`])),
  );
  item(
    "Identificação da clínica",
    em(abertasPublicas, (p) => semIdentificacao(p.texto)),
  );
  item(
    "Termos proibidos",
    em(abertas, (p) => termosProibidos(p.texto)),
  );
  item(
    "Marcadores à espera de conteúdo",
    em(abertasPublicas, (p) => marcadores(p.texto)),
  );
  item("Google e sitemap", [
    ...em(abertas, (p) =>
      problemasDeIndexacao(p.texto, p.robots, oficial && doGoogle.has(p.caminho)),
    ),
    ...(robots.falha || robots.status !== 200
      ? [`/robots.txt: ${robots.falha ?? `respondeu ${robots.status}`}`]
      : problemasDoRobots(robots.texto, base, oficial).map((p) => `/robots.txt: ${p}`)),
    ...sitemap.problemas.map((p) => `/sitemap.xml: ${p}`),
  ]);

  const painel = await emGrupos(
    ["/admin", "/admin/agenda", "/admin/vitrine", "/admin/leads"],
    async (caminho) => ({
      caminho,
      ...(await abrir(`${base}${caminho}`)),
    }),
  );
  item(
    "Painel fechado",
    em(painel, (p) =>
      p.falha
        ? [p.falha]
        : ehDesvio(p) && URL.parse(p.destino, base)?.pathname === LOGIN
          ? []
          : ["não pede login"],
    ),
  );

  const antigo = await abrir(`${base}/avaliacao-auditiva`);
  item(
    "Link antigo das campanhas",
    antigo.falha
      ? [`/avaliacao-auditiva: ${antigo.falha}`]
      : ehDesvio(antigo) && URL.parse(antigo.destino, base)?.pathname === "/lp/avaliacao-auditiva"
        ? []
        : ["/avaliacao-auditiva não leva a /lp/avaliacao-auditiva"],
  );

  const nada = await abrir(`${base}${INEXISTENTE}`);
  item(
    "Página inexistente",
    nada.status === 404 ? [] : [`${INEXISTENTE}: ${nada.falha ?? `respondeu ${nada.status}`}`],
  );
  return itens;
}

/** O comando inteiro. Devolve o código de saída: 0 tudo certo, 1 reprovado, 2 uso errado. */
export async function executar(argv, { log, erro, buscar, limite }) {
  const base = argv.length === 1 ? lerEndereco(argv[0]) : null;
  if (!base) {
    erro(USO);
    return 2;
  }
  log(`Conferindo ${base}`);
  const itens = await conferir(base, { buscar, limite });
  for (const { nome, problemas } of itens) {
    log(`${problemas.length ? "✗" : "✓"} ${nome}`);
    for (const p of problemas) log(`    ${p}`);
  }
  const reprovados = itens.filter((i) => i.problemas.length).length;
  if (!reprovados) {
    log("Tudo certo.");
    return 0;
  }
  log(reprovados === 1 ? "Falta 1 item." : `Faltam ${reprovados} itens.`);
  return 1;
}
