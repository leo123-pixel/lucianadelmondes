"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/supabase/service";
import { type DepsAcesso, type EstadoLogin, entrar, sair } from "./acesso";
import { COOKIE_SESSAO, opcoesDoCookie } from "./sessao";

const TEMPO_DO_BANCO = 3000;

/** As dependências reais: Auth com a sessão nos cookies, contagem pelo service role. */
async function depsReais(): Promise<DepsAcesso> {
  const supabase = await createClient();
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
