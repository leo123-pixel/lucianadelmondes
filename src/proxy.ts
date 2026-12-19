import { type NextRequest, NextResponse } from "next/server";
import { adminProxy } from "@/lib/admin/proxy";
import { statusDaListagem, statusDoArtigo } from "@/lib/blog/existe";
import { LINK_INVALIDO_HEADER, linkTokenStatus, restTokenLookup } from "@/lib/booking/link-exists";
import { modelSlugStatus, restSlugLookup } from "@/lib/catalog/model-exists";

/**
 * Página de modelo com slug inativo ou desconhecido: a resposta sai com o status 404 e o
 * conteúdo do 404 do site (AP-03, AC 2). A página só decide depois de começar a
 * responder, quando o status já é 200; por isso a conferência fica aqui.
 */
export async function proxy(request: NextRequest) {
  // Painel (AU-04, AU-05): sessão, prazo e `X-Robots-Tag`.
  if (request.nextUrl.pathname === "/admin" || request.nextUrl.pathname.startsWith("/admin/")) {
    return adminProxy(request);
  }
  if (request.nextUrl.pathname.startsWith("/agendamento/")) return linkProxy(request);
  if (request.nextUrl.pathname === "/blog" || request.nextUrl.pathname.startsWith("/blog/")) {
    return blogProxy(request);
  }
  const slug = request.nextUrl.pathname.split("/")[2] ?? "";
  if (slug === "apps-e-acessorios") return NextResponse.next();

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return NextResponse.next();

  const status = await modelSlugStatus(slug, restSlugLookup(url, key));
  if (status !== "inexistente") return NextResponse.next();
  // Um caminho que nenhuma rota atende: o Next responde 404 com o `not-found` do site,
  // e o endereço do navegador continua o do modelo.
  return NextResponse.rewrite(new URL("/aparelhos-auditivos/_/modelo-nao-encontrado", request.url));
}

/**
 * Link de reagendar ou cancelar com assinatura errada ou sem linha no banco: a resposta
 * sai com o status 404 e o aviso de link inválido (BK-06, AC 5).
 */
async function linkProxy(request: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const secret = process.env.BOOKING_TOKEN_SECRET;
  if (!url || !serviceKey || !secret) return NextResponse.next();

  let token = "";
  try {
    token = decodeURIComponent(request.nextUrl.pathname.split("/")[2] ?? "");
  } catch {
    // Um `%` malformado não é token nenhum.
  }
  const status = await linkTokenStatus(token, secret, restTokenLookup(url, serviceKey));
  if (status !== "inexistente") return NextResponse.next();
  // Um caminho que nenhuma rota atende: o Next responde 404, e o `not-found` da raiz
  // mostra o aviso do link pelo cabeçalho. O endereço do navegador continua o do link.
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set(LINK_INVALIDO_HEADER, "1");
  return NextResponse.rewrite(new URL("/agendamento/_/link-invalido", request.url), {
    request: { headers: requestHeaders },
  });
}

/**
 * Página da listagem do blog além da última, ou artigo que não está publicado: a resposta
 * sai com o status 404 e o conteúdo do 404 do site (BP-02, AC 11; BP-04, AC 2).
 * SPEC_DEVIATION: o design decide o 404 só com `notFound()` na página.
 * Reason: a página começa a responder com 200 antes de decidir, como a do modelo; o
 * `notFound()` continua na página, para quando o proxy não consegue conferir.
 */
async function blogProxy(request: NextRequest) {
  const slug = request.nextUrl.pathname.split("/")[2];
  // As figuras dos artigos ficam em `public/img/blog`, fora deste caminho: aqui todo
  // segmento é um slug, e o que não é artigo publicado responde 404.
  const status =
    slug === undefined
      ? await statusDaListagem(request.nextUrl.searchParams)
      : await statusDoArtigo(slug);
  if (status !== "inexistente") return NextResponse.next();
  return NextResponse.rewrite(new URL("/blog/_/pagina-nao-encontrada", request.url));
}

export const config = {
  matcher: [
    "/aparelhos-auditivos/:modelo",
    "/agendamento/:token",
    "/blog",
    "/blog/:slug",
    "/admin",
    "/admin/:path*",
  ],
};
