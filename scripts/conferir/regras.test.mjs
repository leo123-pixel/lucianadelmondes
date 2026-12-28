// @vitest-environment node
import { describe, expect, it } from "vitest";
import {
  IDENTIFICACAO,
  lerSitemap,
  marcadores,
  problemasDeIndexacao,
  problemasDoRobots,
  semIdentificacao,
  termosProibidos,
  textoVisivel,
} from "./regras.mjs";

const BASE = "https://www.plenitudecentroauditivo.com.br";
const pagina = (body, head = "<title>Contato</title>") =>
  `<!DOCTYPE html><html><head>${head}</head><body>${body}<footer>${IDENTIFICACAO}</footer></body></html>`;

describe("regras", () => {
  it("finds a visible placeholder a forbidden term and a missing identification", () => {
    const html = pagina(
      `<p>Atendimento: [horários a confirmar]</p><img alt="[Foto oficial Beltone]"><p>Teste gr&aacute;tis</p>`.replace(
        "&aacute;",
        "&#225;",
      ),
    ).replace(IDENTIFICACAO, "Plenitude Centro Auditivo");
    expect(marcadores(html)).toEqual([
      "marcador [horários a confirmar]",
      "marcador [Foto oficial Beltone]",
    ]);
    expect(termosProibidos(html)).toEqual(['termo proibido "teste grátis" em texto']);
    expect(semIdentificacao(html)).toEqual(["sem a identificação da clínica"]);
  });

  it("accepts a clean page and ignores what nobody sees", () => {
    const html = pagina(
      `<!-- [a confirmar] --><script>self.x=["[a confirmar] grátis"]</script><style>a[href]{}</style>
       <template>[a confirmar]</template><p title="Rua > Paz">Fonte [1] e <!-- -->texto</p>`,
    );
    expect(marcadores(html)).toEqual([]);
    expect(termosProibidos(html)).toEqual([]);
    expect(semIdentificacao(html)).toEqual([]);
    expect(textoVisivel(html)).toBe(`Fonte [1] e texto ${IDENTIFICACAO}`);
  });

  it("finds a term in the head and in the alternative text", () => {
    const html = pagina(
      '<img alt="Dra. Luciana">',
      '<title>Oi</title><meta name="description" content="sem juros">',
    );
    expect(termosProibidos(html)).toEqual([
      'termo proibido "Dra." em descrição, campo ou botão',
      'termo proibido "juros" em meta description',
    ]);
  });

  it("finds a term split by a mark and in a field or button", () => {
    const termos = (corpo) => termosProibidos(pagina(corpo));
    expect(termos("<p>É grá<b class='x'>tis</b> hoje</p>")).toEqual([
      'termo proibido "grátis" em texto',
    ]);
    expect(termos("<span>Compre</span><span>já</span>")).toEqual([
      'termo proibido "compre" em texto',
    ]);
    const campo = ['termo proibido "grátis" em descrição, campo ou botão'];
    expect(termos('<input placeholder="Teste, é grátis">')).toEqual(campo);
    expect(termos('<input type="submit" value="Peça grátis">')).toEqual(campo);
    expect(termos('<input type="hidden" value="grátis">')).toEqual([]);
    expect(termos("<p><b>compre</b>ender</p>")).toEqual([]);
    expect(marcadores(pagina('<input placeholder="[telefone]">'))).toEqual(["marcador [telefone]"]);
  });

  it("checks noindex in the page and in the header", () => {
    const aberta = pagina("", '<meta name="robots" content="index, follow">');
    const fechada = pagina("", '<meta content="noindex, nofollow" name="robots">');
    expect(problemasDeIndexacao(aberta, null, true)).toEqual([]);
    expect(problemasDeIndexacao(aberta, null, false)).toEqual(["aberta ao Google, sem noindex"]);
    expect(problemasDeIndexacao(aberta, "noindex", false)).toEqual([]);
    expect(problemasDeIndexacao(fechada, null, false)).toEqual([]);
    expect(problemasDeIndexacao(fechada, null, true)).toEqual(["fechada ao Google (noindex)"]);
  });

  it("checks robots for each address", () => {
    const comSitemap = `User-Agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${BASE}/sitemap.xml\n`;
    const sem = "User-Agent: *\nAllow: /\nDisallow: /api/\n";
    expect(problemasDoRobots(comSitemap, BASE, true)).toEqual([]);
    expect(problemasDoRobots(sem, BASE, false)).toEqual([]);
    expect(problemasDoRobots(sem, BASE, true)).toEqual(["não aponta o sitemap deste endereço"]);
    expect(problemasDoRobots(comSitemap, BASE, false)).toEqual([
      "aponta um sitemap fora do domínio oficial",
    ]);
    expect(problemasDoRobots("User-Agent: *\nDisallow: /\n", BASE, false)).toEqual([
      "bloqueia o site inteiro",
    ]);
  });

  it("reads the sitemap of this address only", () => {
    const xml = `<urlset><url><loc>${BASE}/</loc></url><url><loc>${BASE}/contato</loc></url><url><loc>https://outro.app/x</loc></url></urlset>`;
    expect(lerSitemap(xml, BASE)).toEqual({
      caminhos: ["/", "/contato"],
      problemas: ["endereço de outro site: https://outro.app/x"],
    });
    expect(lerSitemap("<urlset></urlset>", BASE).problemas).toEqual([
      "sem nenhuma página deste site",
    ]);
  });
});
