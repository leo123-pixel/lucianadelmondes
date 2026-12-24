// @vitest-environment node
import { describe, expect, it, vi } from "vitest";
import { LANDINGS, PAGINAS_FIXAS } from "../../src/lib/seo/paginas.ts";
import { conferir, executar, USO } from "./percurso.mjs";
import { IDENTIFICACAO } from "./regras.mjs";

const OFICIAL = "https://www.plenitudecentroauditivo.com.br";
const PROVISORIO = "https://lucianadelmondes.vercel.app";

const pagina = (caminho, { indexa, corpo = "" }) =>
  new Response(
    `<html><head><title>${caminho}</title><meta name="robots" content="${indexa ? "index, follow" : "noindex, nofollow"}"></head><body>${corpo}<footer>${IDENTIFICACAO}</footer></body></html>`,
  );
const desvio = (location, status = 308) => new Response(null, { status, headers: { location } });
const semResposta = (signal) =>
  new Promise((_, falhar) => signal.addEventListener("abort", () => falhar(signal.reason)));

/** Um site de mentira, pronto para o lançamento; `troca` muda a resposta de um caminho. */
function site(base, troca = {}) {
  const pedidos = [];
  const oficial = base === OFICIAL;
  const buscar = async (endereco, opcoes) => {
    pedidos.push({ endereco, metodo: opcoes.method, corpo: opcoes.body });
    const url = new URL(endereco);
    const caminho = url.pathname;
    if (url.protocol === "http:") return desvio(`https://${url.host}${caminho}`);
    if (oficial && !url.host.startsWith("www.")) return desvio(`${base}${caminho}`);
    if (troca[caminho]) return troca[caminho](opcoes.signal);
    if (caminho === "/robots.txt")
      return new Response(
        `User-Agent: *\nAllow: /\n${oficial ? `Sitemap: ${base}/sitemap.xml\n` : ""}`,
      );
    if (caminho === "/sitemap.xml")
      return new Response(
        [...PAGINAS_FIXAS, "/aparelhos-auditivos/beltone-envision"]
          .map((c) => `<url><loc>${base}${c}</loc></url>`)
          .join(""),
      );
    if (caminho === "/admin/login") return pagina(caminho, { indexa: false });
    if (caminho.startsWith("/admin")) return desvio(`/admin/login?voltar=${caminho}`, 307);
    if (caminho === "/avaliacao-auditiva") return desvio("/lp/avaliacao-auditiva", 301);
    if (LANDINGS.includes(caminho)) return pagina(caminho, { indexa: false });
    if (PAGINAS_FIXAS.includes(caminho) || caminho.startsWith("/aparelhos-auditivos/"))
      return pagina(caminho, { indexa: oficial });
    return new Response("nada aqui", { status: 404 });
  };
  return { buscar, pedidos };
}

async function rodar(argv, { buscar }) {
  const linhas = [];
  const erros = [];
  const codigo = await executar(argv, {
    log: (m) => linhas.push(m),
    erro: (m) => erros.push(m),
    buscar,
    limite: 30,
  });
  return { codigo, linhas, erros };
}

const ITENS = [
  "HTTPS",
  "Domínio sem www",
  "Páginas no ar (18)",
  "Identificação da clínica",
  "Termos proibidos",
  "Marcadores à espera de conteúdo",
  "Google e sitemap",
  "Painel fechado",
  "Link antigo das campanhas",
  "Página inexistente",
];

describe("conferir", () => {
  it("says tudo certo and exits 0", async () => {
    const oficial = await rodar([`${OFICIAL}/`], site(OFICIAL));
    expect(oficial.linhas.at(-1)).toBe("Tudo certo.");
    expect(oficial.codigo).toBe(0);
    const provisorio = await rodar([PROVISORIO], site(PROVISORIO));
    expect(provisorio.linhas.at(-1)).toBe("Tudo certo.");
    expect(provisorio.codigo).toBe(0);
  });

  it("lists every item of the launch", async () => {
    const { linhas } = await rodar([OFICIAL], site(OFICIAL));
    expect(linhas.slice(1, -1)).toEqual(ITENS.map((i) => `✓ ${i}`));
  });

  it("finishes the other items and exits 1", async () => {
    const { codigo, linhas } = await rodar(
      [OFICIAL],
      site(OFICIAL, {
        "/": () => pagina("/", { indexa: false }),
        "/contato": () =>
          pagina("/contato", { indexa: true, corpo: "<p>[horários a confirmar]</p>" }),
        "/blog": () => new Response("erro", { status: 500 }),
        "/duvidas": () => pagina("/duvidas", { indexa: true, corpo: "<p>Consulta gratuita</p>" }),
        "/privacidade": () =>
          new Response(
            '<html><head><meta name="robots" content="index"></head><body>Oi</body></html>',
          ),
        "/admin/leads": () => pagina("/admin/leads", { indexa: false }),
        "/avaliacao-auditiva": () => new Response("", { status: 404 }),
        "/pagina-que-nao-existe-conferencia": () => pagina("/x", { indexa: false }),
      }),
    );
    expect(codigo).toBe(1);
    expect(linhas.slice(1)).toEqual([
      "✓ HTTPS",
      "✓ Domínio sem www",
      "✗ Páginas no ar (18)",
      "    /blog: respondeu 500",
      "✗ Identificação da clínica",
      "    /privacidade: sem a identificação da clínica",
      "✗ Termos proibidos",
      '    /duvidas: termo proibido "gratuita" em texto',
      "✗ Marcadores à espera de conteúdo",
      "    /contato: marcador [horários a confirmar]",
      "✗ Google e sitemap",
      "    /: fechada ao Google (noindex)",
      "✗ Painel fechado",
      "    /admin/leads: não pede login",
      "✗ Link antigo das campanhas",
      "    /avaliacao-auditiva não leva a /lp/avaliacao-auditiva",
      "✗ Página inexistente",
      "    /pagina-que-nao-existe-conferencia: respondeu 200",
      "Faltam 8 itens.",
    ]);
  });

  it("fails the address that does not lead to https and www", async () => {
    const { buscar } = site(OFICIAL);
    const { codigo, linhas } = await rodar([OFICIAL], {
      buscar: (url, o) =>
        url.startsWith(OFICIAL) ? buscar(url, o) : Promise.resolve(new Response("oi")),
    });
    expect(codigo).toBe(1);
    expect(linhas).toContain("✗ HTTPS");
    expect(linhas).toContain("✗ Domínio sem www");
    expect(linhas.at(-1)).toBe("Faltam 2 itens.");
  });

  it("fails the http address that leads to another site", async () => {
    const { buscar } = site(OFICIAL);
    const { linhas } = await rodar([OFICIAL], {
      buscar: async (url, o) =>
        url.startsWith("http://") ? desvio("https://outro.example/") : buscar(url, o),
    });
    expect(linhas).toContain("✗ HTTPS");
    expect(linhas.at(-1)).toBe("Falta 1 item.");
  });

  it("fails the temporary address when it is open to google", async () => {
    const { codigo, linhas } = await rodar(
      [PROVISORIO],
      site(PROVISORIO, { "/contato": () => pagina("/contato", { indexa: true }) }),
    );
    expect(codigo).toBe(1);
    expect(linhas).toContain("    /contato: aberta ao Google, sem noindex");
    expect(linhas.at(-1)).toBe("Falta 1 item.");
  });

  it("refuses a missing or invalid address without any request", async () => {
    const { buscar, pedidos } = site(OFICIAL);
    for (const argv of [
      [],
      [""],
      ["plenitudecentroauditivo.com.br"],
      ["http://www.plenitudecentroauditivo.com.br"],
      ["https://localhost"],
      ["https://pessoa:senha@exemplo.com"],
      ["ftp://exemplo.com"],
      [OFICIAL, PROVISORIO],
    ]) {
      const { codigo, erros, linhas } = await rodar(argv, { buscar });
      expect(codigo, argv.join(" ")).toBe(2);
      expect(erros).toEqual([USO]);
      expect(linhas).toEqual([]);
    }
    expect(pedidos).toEqual([]);
  });

  it("tries a silent page once more and fails it", async () => {
    const muda = site(OFICIAL, { "/contato": semResposta });
    const { codigo, linhas } = await rodar([OFICIAL], muda);
    expect(codigo).toBe(1);
    expect(muda.pedidos.filter((p) => p.endereco === `${OFICIAL}/contato`)).toHaveLength(2);
    expect(linhas.join("\n")).toMatch(
      /\/contato: não respondeu em \d+ segundos, em duas tentativas/,
    );
    expect(linhas).toContain("✓ Painel fechado");

    // Sem outro limite, cada pedido espera 15 segundos.
    const relogio = vi.spyOn(AbortSignal, "timeout").mockImplementation(() => {
      const controle = new AbortController();
      setTimeout(() => controle.abort(new DOMException("tempo", "TimeoutError")), 30);
      return controle.signal;
    });
    const itens = await conferir(OFICIAL, {
      buscar: site(OFICIAL, { "/contato": semResposta }).buscar,
    });
    expect(new Set(relogio.mock.calls.map(([ms]) => ms))).toEqual(new Set([15_000]));
    relogio.mockRestore();
    expect(itens.flatMap((i) => i.problemas)).toEqual([
      "/contato: não respondeu em 15 segundos, em duas tentativas",
    ]);

    // Uma falha só não reprova.
    let vez = 0;
    const tropeca = site(OFICIAL, {
      "/contato": (signal) => (vez++ ? pagina("/contato", { indexa: true }) : semResposta(signal)),
    });
    expect((await rodar([OFICIAL], tropeca)).codigo).toBe(0);
  });

  it("falls back to the fixed pages without a sitemap", async () => {
    for (const mapa of [() => new Response("", { status: 500 }), () => new Response("<urlset/>")]) {
      const s = site(OFICIAL, { "/sitemap.xml": mapa });
      const { codigo, linhas } = await rodar([OFICIAL], s);
      expect(codigo).toBe(1);
      expect(linhas).toContain("✗ Google e sitemap");
      const lidas = s.pedidos.map((p) => p.endereco);
      for (const c of PAGINAS_FIXAS) expect(lidas).toContain(`${OFICIAL}${c}`);
    }
  });

  it("only sends GET and HEAD", async () => {
    const { buscar, pedidos } = site(OFICIAL);
    await rodar([OFICIAL], { buscar });
    expect(pedidos.length).toBeGreaterThan(20);
    for (const p of pedidos) {
      expect(["GET", "HEAD"], p.endereco).toContain(p.metodo);
      expect(p.corpo).toBeUndefined();
    }
  });
});
