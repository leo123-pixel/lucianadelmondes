import { COOKIE_SESSAO, lerSessao, opcoesDoCookie } from "./sessao";

export type Papel = "admin" | "recepcao";
export type Equipe = { userId: string; nome: string; papel: Papel };

export const LOGIN_EXPIROU = "/admin/login?motivo=expirou";
export const LOGIN_SEM_ACESSO = "/admin/login?motivo=sem-acesso";

export type DepsEquipe = {
  /** O usuário da sessão do Auth, ou `null`. */
  usuario(): Promise<{ id: string } | null>;
  /** O valor do cookie `admin_sessao`. */
  cookieSessao(): Promise<string | undefined>;
  /** A linha de `profiles` do usuário, ou `null`; erro do banco lança. */
  perfil(userId: string): Promise<{ full_name: string; role: Papel } | null>;
  /** Encerra a sessão do Auth e apaga o cookie do prazo. */
  sair(): Promise<void>;
  agora(): Date;
  segredo?: string;
  /** `redirect()` do Next: não volta. */
  redirecionar(destino: string): never;
};

async function depsReais(): Promise<DepsEquipe> {
  const [{ cookies }, { redirect }, { connection }, { createClient }] = await Promise.all([
    import("next/headers"),
    import("next/navigation"),
    import("next/server"),
    import("@/lib/supabase/server"),
  ]);
  // Antes do cliente: o supabase-js lê `Date.now()`, que só vale numa requisição de verdade
  // (sem isso, o Next acusa um valor instável ao pré-renderizar cada página do painel).
  await connection();
  const supabase = await createClient();
  const loja = await cookies();
  return {
    async usuario() {
      const { data, error } = await supabase.auth.getUser();
      return error || !data.user ? null : { id: data.user.id };
    },
    cookieSessao: async () => loja.get(COOKIE_SESSAO)?.value,
    async perfil(userId) {
      const { data, error } = await supabase
        .from("profiles")
        .select("full_name, role")
        .eq("user_id", userId)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
    async sair() {
      await supabase.auth.signOut({ scope: "local" }).catch(() => undefined);
      try {
        loja.set(COOKIE_SESSAO, "", { ...opcoesDoCookie(), maxAge: 0 });
      } catch {
        // Server Component não grava cookie: o proxy encerra na próxima requisição.
      }
    },
    agora: () => new Date(),
    redirecionar: (destino) => redirect(destino),
  };
}

/** O login com `voltar` (a página onde a pessoa estava) e o motivo, como o proxy monta. */
function login(voltar: string | undefined, motivo?: string): string {
  if (!voltar) return motivo ? `/admin/login?motivo=${motivo}` : "/admin/login";
  const params = new URLSearchParams({ voltar });
  if (motivo) params.set("motivo", motivo);
  return `/admin/login?${params.toString()}`;
}

/**
 * Guarda das páginas e das Server Actions do painel (AU-04 e AU-05): sem sessão do Auth,
 * vai ao login; com o prazo de 2 ou 12 horas vencido, encerra a sessão e o login diz que
 * expirou (a ação não roda); sem linha em `profiles` (perfil apagado com a sessão aberta),
 * encerra a sessão e o login diz que a conta não tem acesso. `voltar`: a página de onde a
 * Server Action veio, para o login levar de volta a ela (E8).
 */
export async function exigirEquipe(deps?: DepsEquipe, voltar?: string): Promise<Equipe> {
  const d = deps ?? (await depsReais());
  const usuario = await d.usuario();
  if (!usuario) return d.redirecionar(login(voltar));
  const sessao = lerSessao(await d.cookieSessao(), d.agora(), d.segredo);
  if (sessao.estado !== "ok") {
    await d.sair();
    return d.redirecionar(voltar ? login(voltar, "expirou") : LOGIN_EXPIROU);
  }
  const perfil = await d.perfil(usuario.id);
  if (!perfil) {
    await d.sair();
    return d.redirecionar(LOGIN_SEM_ACESSO);
  }
  return { userId: usuario.id, nome: perfil.full_name, papel: perfil.role };
}
