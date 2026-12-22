// @vitest-environment node
import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import { adminProxy, decidirAdmin, type DepsProxy } from "./proxy";
import { COOKIE_SESSAO, criarSessao, lerSessao } from "./sessao";
import { LIMITE_DO_ENVIO } from "./vitrine/limite";

const SEGREDO = "s".repeat(32);
const AGORA = new Date("2026-12-19T15:00:00Z");
const HORA = 60 * 60_000;

describe("decidirAdmin", () => {
  it("sends a visitor without a session to the login with voltar", () => {
    for (const caminho of ["/admin", "/admin/agenda", "/admin/leads"]) {
      const d = decidirAdmin({ caminho, busca: "?dia=2", temUsuario: false, sessao: "invalida" });
      const destino = new URL(d.redirecionar ?? "", "http://x");
      expect(destino.pathname).toBe("/admin/login");
      expect(destino.searchParams.get("voltar")).toBe(`${caminho}?dia=2`);
    }
    // As três telas de acesso abrem sem sessão.
    for (const caminho of ["/admin/login", "/admin/recuperar-senha", "/admin/redefinir-senha"]) {
      expect(decidirAdmin({ caminho, temUsuario: false, sessao: "invalida" }).redirecionar).toBe(
        null,
      );
    }
  });

  it("sends a signed in person from admin to the agenda", () => {
    expect(decidirAdmin({ caminho: "/admin", temUsuario: true, sessao: "ok" }).redirecionar).toBe(
      "/admin/agenda",
    );
    expect(decidirAdmin({ caminho: "/admin/", temUsuario: true, sessao: "ok" }).redirecionar).toBe(
      "/admin/agenda",
    );
    // As seções seguem e renovam o prazo.
    expect(decidirAdmin({ caminho: "/admin/vitrine", temUsuario: true, sessao: "ok" })).toEqual({
      redirecionar: null,
      sair: false,
      renovar: true,
    });
  });

  it("sends a signed in person from the login to the agenda", () => {
    expect(
      decidirAdmin({ caminho: "/admin/login", temUsuario: true, sessao: "ok" }).redirecionar,
    ).toBe("/admin/agenda");
  });

  it("ends an expired session and sends it to the login with the reason", () => {
    for (const sessao of ["inativa", "longa", "invalida"] as const) {
      const d = decidirAdmin({ caminho: "/admin/leads", temUsuario: true, sessao });
      expect(d.sair).toBe(true);
      const destino = new URL(d.redirecionar ?? "", "http://x");
      expect(destino.pathname).toBe("/admin/login");
      expect(destino.searchParams.get("voltar")).toBe("/admin/leads");
      expect(destino.searchParams.get("motivo")).toBe("expirou");
    }
  });
});

/** Auth simulado: com ou sem usuário; `sair` grava cookies vazios, como o Supabase. */
function deps(temUsuario: boolean, registro: string[] = []): DepsProxy {
  return {
    agora: () => AGORA,
    segredo: SEGREDO,
    auth: (_req, gravar) => ({
      temUsuario: async () => temUsuario,
      sair: async () => {
        registro.push("sair");
        gravar([{ name: "sb-auth-token", value: "", options: { maxAge: 0 } }]);
      },
    }),
  };
}

const pedido = (caminho: string, cookie?: string) =>
  new NextRequest(`http://localhost:3100${caminho}`, {
    headers: cookie ? { cookie: `${COOKIE_SESSAO}=${cookie}` } : {},
  });

describe("adminProxy", () => {
  it("sets the noindex header on every admin response", async () => {
    const emDia = criarSessao(new Date(AGORA.getTime() - HORA), SEGREDO);
    const vencido = criarSessao(new Date(AGORA.getTime() - 3 * HORA), SEGREDO);
    const casos: [string, boolean, string | undefined][] = [
      ["/admin/agenda", false, undefined],
      ["/admin/login", false, undefined],
      ["/admin/recuperar-senha", false, undefined],
      ["/admin", true, emDia],
      ["/admin/agenda", true, emDia],
      ["/admin/agenda", true, vencido],
    ];
    for (const [caminho, usuario, cookie] of casos) {
      const resposta = await adminProxy(pedido(caminho, cookie), deps(usuario));
      expect(resposta.headers.get("X-Robots-Tag"), caminho).toBe("noindex, nofollow");
    }
  });

  it("renews the activity of a session in time and ends an expired one", async () => {
    const registro: string[] = [];
    const emDia = criarSessao(new Date(AGORA.getTime() - HORA), SEGREDO);
    const ok = await adminProxy(pedido("/admin/agenda", emDia), deps(true, registro));
    expect(ok.headers.get("location")).toBeNull();
    const renovado = ok.cookies.get(COOKIE_SESSAO)?.value;
    // A última atividade passa a ser agora: 1 h 59 min depois, ainda vale.
    expect(lerSessao(renovado, new Date(AGORA.getTime() + 119 * 60_000), SEGREDO).estado).toBe(
      "ok",
    );
    expect(registro).toEqual([]);

    const vencido = criarSessao(new Date(AGORA.getTime() - 2 * HORA - 60_000), SEGREDO);
    const fim = await adminProxy(pedido("/admin/agenda", vencido), deps(true, registro));
    const destino = new URL(fim.headers.get("location") ?? "");
    expect(destino.pathname).toBe("/admin/login");
    expect(destino.searchParams.get("motivo")).toBe("expirou");
    expect(registro).toEqual(["sair"]);
    expect(fim.cookies.get(COOKIE_SESSAO)?.value).toBe("");
    expect(fim.cookies.get("sb-auth-token")?.value).toBe("");
  });

  it("sends an expired form submission to the login the way a server action redirects", async () => {
    const vencido = criarSessao(new Date(AGORA.getTime() - 2 * HORA - 60_000), SEGREDO);
    const envio = (headers: Record<string, string>) =>
      adminProxy(
        new NextRequest("http://localhost:3000/admin/agenda?ag=1", {
          method: "POST",
          headers: { ...headers, cookie: `${COOKIE_SESSAO}=${vencido}` },
        }),
        deps(true),
      );
    const login = "/admin/login?voltar=%2Fadmin%2Fagenda%3Fag%3D1&motivo=expirou";

    const comJs = await envio({ "next-action": "abc" });
    expect(comJs.headers.get("x-action-redirect")).toBe(`${login};push`);
    expect(comJs.headers.get("location")).toBeNull();
    // A ação não segue para o Next, e a sessão acaba.
    expect(comJs.headers.get("x-middleware-next")).toBeNull();
    expect(comJs.cookies.get(COOKIE_SESSAO)?.value).toBe("");

    // Sem JavaScript, o navegador segue o 303.
    const semJs = await envio({});
    expect(semJs.status).toBe(303);
    expect(semJs.headers.get("location")).toBe(`http://localhost:3000${login}`);
  });

  it("sends a photo over the server limit back to the model with the reason", async () => {
    const emDia = criarSessao(new Date(AGORA.getTime() - HORA), SEGREDO);
    const modelo = "/admin/vitrine/32000000-0000-4000-8000-000000000001";
    const enviar = (tamanho: number, caminho = modelo, usuario = true) =>
      adminProxy(
        new NextRequest(`http://localhost:3100${caminho}?aviso=salvo`, {
          method: "POST",
          headers: { cookie: `${COOKIE_SESSAO}=${emDia}`, "content-length": `${tamanho}` },
        }),
        deps(usuario),
      );
    const grande = await enviar(LIMITE_DO_ENVIO + 1);
    expect(grande.status).toBe(303);
    expect(grande.headers.get("location")).toBe(
      `http://localhost:3100${modelo}?fotos=grande#fotos`,
    );
    // No limite, a ação decide; fora da edição e sem sessão, vale a regra de sempre.
    expect((await enviar(LIMITE_DO_ENVIO)).headers.get("location")).toBeNull();
    expect((await enviar(9e6, "/admin/vitrine/novo")).headers.get("location")).toBeNull();
    expect((await enviar(9e6, modelo, false)).headers.get("location")).toContain("/admin/login");
  });
});
