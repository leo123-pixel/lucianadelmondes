// @vitest-environment node
import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import { adminProxy, decidirAdmin, type DepsProxy } from "./proxy";
import { COOKIE_SESSAO, criarSessao, lerSessao } from "./sessao";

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

  it("lets a server action through so the action goes to the login itself", () => {
    // O JavaScript não segue o redirecionamento de uma Server Action: ela segue, sem sair
    // nem renovar, e o `exigirEquipe()` da ação leva ao login sem gravar (E8).
    for (const [temUsuario, sessao] of [
      [false, "invalida"],
      [true, "inativa"],
      [true, "longa"],
    ] as const) {
      expect(decidirAdmin({ caminho: "/admin/agenda", temUsuario, sessao, acao: true })).toEqual({
        redirecionar: null,
        sair: false,
        renovar: false,
      });
    }
    // Com a sessão em dia, a ação renova o prazo como qualquer pedido.
    expect(
      decidirAdmin({ caminho: "/admin/agenda", temUsuario: true, sessao: "ok", acao: true }),
    ).toEqual({ redirecionar: null, sair: false, renovar: true });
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

    // A mesma sessão vencida numa Server Action do JavaScript segue para a ação.
    const acao = await adminProxy(
      new NextRequest("http://localhost:3100/admin/agenda", {
        method: "POST",
        headers: { cookie: `${COOKIE_SESSAO}=${vencido}`, "next-action": "abc" },
      }),
      deps(true, registro),
    );
    expect(acao.headers.get("location")).toBeNull();
    expect(registro).toEqual(["sair"]);
  });
});
