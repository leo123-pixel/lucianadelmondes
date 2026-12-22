import { createServerClient } from "@supabase/ssr";
import { type NextRequest, NextResponse } from "next/server";
import { COOKIE_SESSAO, type EstadoSessao, lerSessao, opcoesDoCookie } from "./sessao";
import { enderecoDasFotos } from "./vitrine/enderecos";
import { LIMITE_DO_ENVIO } from "./vitrine/limite";

/** As três telas de acesso: abrem sem sessão (AU-04, AC 1). */
export const TELAS_DE_ACESSO = [
  "/admin/login",
  "/admin/recuperar-senha",
  "/admin/redefinir-senha",
] as const;

export const ROBOTS_ADMIN = "noindex, nofollow";
export const INICIO_DO_PAINEL = "/admin/agenda";

export type EntradaAdmin = {
  /** `pathname` da requisição. */
  caminho: string;
  /** `search` da requisição, com o `?`, ou vazio. */
  busca?: string;
  temUsuario: boolean;
  sessao: EstadoSessao;
};

/** O que o proxy faz: seguir ou redirecionar, encerrar a sessão, renovar o prazo. */
export type DecisaoAdmin = { redirecionar: string | null; sair: boolean; renovar: boolean };

const ehTelaDeAcesso = (caminho: string) =>
  (TELAS_DE_ACESSO as readonly string[]).includes(caminho.replace(/\/+$/, ""));

const comVoltar = (caminho: string, busca: string, motivo?: string) => {
  const params = new URLSearchParams({ voltar: `${caminho}${busca}` });
  if (motivo) params.set("motivo", motivo);
  return `/admin/login?${params.toString()}`;
};

/**
 * A regra do `/admin` (AU-04 e AU-05), sem efeitos: sem usuário, só as telas de acesso
 * abrem, o resto vai ao login com `voltar`; com usuário e o prazo vencido (ou o cookie do
 * prazo ausente ou adulterado), a sessão acaba e o login diz que expirou; com usuário e
 * sessão em dia, `/admin` e `/admin/login` levam à Agenda e o resto segue, renovando.
 */
export function decidirAdmin({
  caminho,
  busca = "",
  temUsuario,
  sessao,
}: EntradaAdmin): DecisaoAdmin {
  const seguir: DecisaoAdmin = { redirecionar: null, sair: false, renovar: false };
  const pagina = caminho.replace(/\/+$/, "") || "/";
  if (!temUsuario) {
    if (ehTelaDeAcesso(pagina)) return seguir;
    return { ...seguir, redirecionar: comVoltar(caminho, busca) };
  }
  if (sessao !== "ok") {
    // A recuperação e a troca de senha abrem com a sessão do link, sem o cookie do prazo.
    if (pagina === "/admin/recuperar-senha" || pagina === "/admin/redefinir-senha") return seguir;
    // No login, a sessão vencida acaba e o formulário aparece.
    if (pagina === "/admin/login") return { ...seguir, sair: true };
    return { redirecionar: comVoltar(caminho, busca, "expirou"), sair: true, renovar: false };
  }
  if (pagina === "/admin" || pagina === "/admin/login") {
    return { ...seguir, redirecionar: INICIO_DO_PAINEL };
  }
  return { ...seguir, renovar: true };
}

type CookieDoAuth = { name: string; value: string; options: Record<string, unknown> };

/** O Supabase Auth visto do proxy: há usuário? encerrar a sessão. */
export type AuthDoProxy = { temUsuario(): Promise<boolean>; sair(): Promise<void> };

export type DepsProxy = {
  /** O Auth da requisição; os cookies que ele grava vão para `gravar`. */
  auth: (request: NextRequest, gravar: (cookies: CookieDoAuth[]) => void) => AuthDoProxy | null;
  agora: () => Date;
  segredo?: string;
};

/** O Auth com `@supabase/ssr`: lê os cookies da requisição e devolve os renovados. */
function authDoSupabase(
  request: NextRequest,
  gravar: (cookies: CookieDoAuth[]) => void,
): AuthDoProxy | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const chave = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !chave) return null;
  const supabase = createServerClient(url, chave, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (lista) => gravar(lista as CookieDoAuth[]),
    },
  });
  return {
    async temUsuario() {
      try {
        // `getUser` pergunta ao Auth, não só confere a assinatura do token: uma sessão
        // encerrada em outro lugar (a troca de senha encerra as outras, AU-02 AC 3) deixa de
        // valer já, e não só quando o token vencer.
        const { data, error } = await supabase.auth.getUser();
        return !error && !!data?.user?.id;
      } catch {
        // Auth fora: ninguém passa (o login mostra o aviso de indisponível).
        return false;
      }
    },
    async sair() {
      try {
        await supabase.auth.signOut({ scope: "local" });
      } catch {
        // Auth fora: os cookies da sessão saem mesmo assim, abaixo.
      }
    },
  };
}

/**
 * O redirecionamento do proxy. Uma Server Action enviada pelo JavaScript da página é um
 * `fetch`: ele seguiria o 303 por dentro, o Next descartaria o HTML do login e o botão
 * pareceria não fazer nada. Para ela, o destino vai em `x-action-redirect`, o cabeçalho com
 * que o Next responde a um `redirect()` numa ação, e o navegador abre o login.
 */
function redirecionar(request: NextRequest, destino: string) {
  if (request.method === "POST" && request.headers.has("next-action")) {
    return new NextResponse(null, { headers: { "x-action-redirect": `${destino};push` } });
  }
  return NextResponse.redirect(new URL(destino, request.url), 303);
}

/**
 * Um envio acima do limite do servidor nem chega à ação: o Next responde com a página de
 * erro. Na edição de um modelo só a foto pesa tanto, e a pessoa volta com a frase da recusa
 * (VL-03, AC 5). Com JavaScript, a página confere o tamanho antes.
 */
function voltaDaFotoGrande(request: NextRequest) {
  const modelo = /^\/admin\/vitrine\/([0-9a-f-]{36})\/?$/i.exec(request.nextUrl.pathname)?.[1];
  const tamanho = Number(request.headers.get("content-length"));
  if (request.method !== "POST" || !modelo || !(tamanho > LIMITE_DO_ENVIO)) return null;
  return enderecoDasFotos(modelo, { fotos: "grande" });
}

const depsReais = (): DepsProxy => ({ auth: authDoSupabase, agora: () => new Date() });

/**
 * O ramo `/admin` do `proxy.ts`: aplica `decidirAdmin`, encerra a sessão quando pedido,
 * renova o prazo e põe `X-Robots-Tag: noindex, nofollow` em toda resposta (AU-04, AC 2).
 */
export async function adminProxy(request: NextRequest, deps: DepsProxy = depsReais()) {
  const cookiesDoAuth: CookieDoAuth[] = [];
  const gravar = (lista: CookieDoAuth[]) => {
    for (const c of lista) {
      request.cookies.set(c.name, c.value);
      cookiesDoAuth.push(c);
    }
  };
  const auth = deps.auth(request, gravar);
  const temUsuario = auth ? await auth.temUsuario() : false;
  const leitura = lerSessao(request.cookies.get(COOKIE_SESSAO)?.value, deps.agora(), deps.segredo);
  const decisao = decidirAdmin({
    caminho: request.nextUrl.pathname,
    busca: request.nextUrl.search,
    temUsuario,
    sessao: leitura.estado,
  });
  if (decisao.sair) {
    await auth?.sair();
    request.cookies.delete(COOKIE_SESSAO);
  }

  const destino = decisao.redirecionar ?? voltaDaFotoGrande(request);
  const resposta = destino ? redirecionar(request, destino) : NextResponse.next({ request });
  for (const c of cookiesDoAuth) resposta.cookies.set(c.name, c.value, c.options);
  if (decisao.sair) {
    resposta.cookies.set(COOKIE_SESSAO, "", { ...opcoesDoCookie(), maxAge: 0 });
  } else if (decisao.renovar && leitura.renovada) {
    resposta.cookies.set(COOKIE_SESSAO, leitura.renovada, opcoesDoCookie());
  }
  resposta.headers.set("X-Robots-Tag", ROBOTS_ADMIN);
  return resposta;
}
