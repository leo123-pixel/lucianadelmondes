"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { createServiceClient } from "@/lib/supabase/service";
import {
  type DepsAcesso,
  type EstadoLogin,
  type EstadoPedido,
  type EstadoTroca,
  entrar,
  LIMITE_DE_PEDIDOS,
  pedirLink,
  sair,
  trocarSenha,
} from "./acesso";
import { COOKIE_SESSAO, opcoesDoCookie } from "./sessao";

const TEMPO_DO_BANCO = 3000;

/** As dependências reais: Auth com a sessão nos cookies, contagem pelo service role. */
async function depsReais(cliente?: Awaited<ReturnType<typeof createClient>>): Promise<DepsAcesso> {
  const supabase = cliente ?? (await createClient());
  const loja = await cookies();
  return {
    async contarErros(chave) {
      const { data, error } = await createServiceClient()
        .rpc("rate_limit_count", { p_key: chave, p_window_seconds: 900 })
        .abortSignal(AbortSignal.timeout(TEMPO_DO_BANCO));
      if (error) throw error;
      return data ?? 0;
    },
    async contarErro(chave) {
      const { error } = await createServiceClient()
        .rpc("hit_rate_limit", { p_key: chave, p_window_seconds: 900, p_max_hits: 5 })
        .abortSignal(AbortSignal.timeout(TEMPO_DO_BANCO));
      if (error) throw error;
    },
    async entrarNoAuth(email, senha) {
      try {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password: senha });
        if (!error && data.user) return { ok: true, userId: data.user.id };
        // 4xx (credenciais erradas, e-mail não confirmado) é erro de quem digitou; limite
        // do próprio Auth (429), 5xx ou rede fora é indisponibilidade.
        const status = error?.status ?? 500;
        if (status === 429 || status >= 500) return { ok: false, motivo: "indisponivel" };
        return { ok: false, motivo: "credenciais" };
      } catch {
        return { ok: false, motivo: "indisponivel" };
      }
    },
    async perfil(userId) {
      const { data, error } = await supabase
        .from("profiles")
        .select("full_name")
        .eq("user_id", userId)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
    async sair(escopo = "local") {
      await supabase.auth.signOut({ scope: escopo }).catch(() => undefined);
    },
    async gravarSessao(valor) {
      loja.set(COOKIE_SESSAO, valor, opcoesDoCookie());
    },
    async apagarSessao() {
      loja.set(COOKIE_SESSAO, "", { ...opcoesDoCookie(), maxAge: 0 });
    },
    agora: () => new Date(),
    redirecionar: (destino) => redirect(destino),
  };
}

/** "Entrar" de `/admin/login`: funciona sem JavaScript (formulário comum). */
export async function entrarAction(anterior: EstadoLogin, formData: FormData) {
  return entrar(anterior, formData, await depsReais());
}

/** "Sair" do menu do painel. */
export async function sairAction() {
  await sair(await depsReais());
}

/**
 * A origem do site que recebeu o pedido, para o link do e-mail voltar a ele (o site local
 * e o do e2e rodam em portas diferentes). O Auth só aceita destinos da lista
 * `additional_redirect_urls`; um `Host` forjado não vira link.
 */
async function origem() {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  const protocolo = h.get("x-forwarded-proto") ?? "http";
  return host ? `${protocolo}://${host}` : (process.env.NEXT_PUBLIC_SITE_URL ?? "");
}

/** "Enviar link" de `/admin/recuperar-senha`. */
export async function pedirLinkAction(anterior: EstadoPedido, formData: FormData) {
  const supabase = await createClient();
  const destino = `${await origem()}/admin/redefinir-senha`;
  return pedirLink(anterior, formData, {
    contarPedido: async (chave) =>
      (await checkRateLimit(chave, { windowSeconds: 900, max: LIMITE_DE_PEDIDOS })).allowed,
    async enviarLink(email) {
      const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: destino });
      if (error) throw error;
    },
  });
}

/** "Salvar nova senha" de `/admin/redefinir-senha` (recuperação e convite). */
export async function trocarSenhaAction(anterior: EstadoTroca, formData: FormData) {
  const supabase = await createClient();
  // O mesmo cliente verifica o link, troca a senha e encerra as outras sessões.
  const base = await depsReais(supabase);
  return trocarSenha(anterior, formData, {
    async verificarLink(tokenHash, tipo) {
      try {
        const { data, error } = await supabase.auth.verifyOtp({
          token_hash: tokenHash,
          type: tipo,
        });
        return !error && !!data.session;
      } catch {
        return false;
      }
    },
    async trocarSenhaNoAuth(senha) {
      try {
        const { error } = await supabase.auth.updateUser({ password: senha });
        if (error) console.error("troca de senha: o Auth recusou", error.code ?? error.status);
        return !error;
      } catch {
        return false;
      }
    },
    sair: base.sair,
    gravarSessao: base.gravarSessao,
    agora: base.agora,
    redirecionar: base.redirecionar,
  });
}
