// @vitest-environment node
import { describe, expect, it } from "vitest";
import { executar } from "./admin-criar.mjs";

const CHAVE = "chave-service-role-secreta-0123456789";
const ENV = {
  NEXT_PUBLIC_SUPABASE_URL: "http://127.0.0.1:54321",
  SUPABASE_SERVICE_ROLE_KEY: CHAVE,
  NEXT_PUBLIC_SITE_URL: "http://localhost:3000",
};

/** Supabase simulado: usuários do Auth, convites mandados e perfis. */
function supabaseSimulado(existentes = []) {
  const banco = { usuarios: [...existentes], convites: [], perfis: [] };
  const deps = (env) => ({
    async existeConta(email) {
      return banco.usuarios.some((u) => u.email === email);
    },
    async convidar(email, nome) {
      // Como o Auth: a uma conta convidada e ainda sem senha, o convite sai de novo.
      const existente = banco.usuarios.find((u) => u.email === email);
      if (existente) {
        banco.convites.push({
          email,
          redirectTo: `${env.NEXT_PUBLIC_SITE_URL}/admin/redefinir-senha`,
        });
        return { id: existente.id };
      }
      const id = `u${banco.usuarios.length + 1}`;
      banco.usuarios.push({ id, email, nome });
      banco.convites.push({
        email,
        redirectTo: `${env.NEXT_PUBLIC_SITE_URL}/admin/redefinir-senha`,
      });
      return { id };
    },
    async criarPerfil(id, nome) {
      banco.perfis.push({ user_id: id, full_name: nome, role: "admin" });
    },
    async removerUsuario(id) {
      banco.usuarios = banco.usuarios.filter((u) => u.id !== id);
    },
  });
  return { banco, deps };
}

async function rodar(argv, sb, env = ENV) {
  const saida = [];
  const codigo = await executar(argv, env, {
    log: (m) => saida.push(m),
    erro: (m) => saida.push(m),
    deps: sb.deps,
  });
  return { codigo, saida: saida.join("\n") };
}

describe("admin criar", () => {
  it("creates the user and the admin profile and sends the invite", async () => {
    const sb = supabaseSimulado();
    const r = await rodar(["--nome", "Luciana Delmondes", "--email", "Luciana@Teste.local"], sb);
    expect(r.codigo).toBe(0);
    expect(sb.banco.usuarios).toEqual([
      { id: "u1", email: "luciana@teste.local", nome: "Luciana Delmondes" },
    ]);
    expect(sb.banco.perfis).toEqual([
      { user_id: "u1", full_name: "Luciana Delmondes", role: "admin" },
    ]);
    expect(sb.banco.convites).toEqual([
      { email: "luciana@teste.local", redirectTo: "http://localhost:3000/admin/redefinir-senha" },
    ]);
    expect(r.saida).not.toContain(CHAVE);
  });

  it("refuses an email that already has an account", async () => {
    const sb = supabaseSimulado([{ id: "u1", email: "luciana@teste.local", nome: "Luciana" }]);
    const r = await rodar(["--nome", "Outra Pessoa", "--email", "luciana@teste.local"], sb);
    expect(r.codigo).toBe(1);
    expect(r.saida).toContain("Já existe uma conta com este e-mail.");
    expect(sb.banco.usuarios).toHaveLength(1);
    expect(sb.banco.perfis).toEqual([]);
    expect(sb.banco.convites).toEqual([]);
  });

  it("fails without a name or a valid email and creates nothing", async () => {
    const sb = supabaseSimulado();
    const casos = [
      [["--email", "luciana@teste.local"], "Informe o nome com --nome."],
      [["--nome", "   ", "--email", "luciana@teste.local"], "Informe o nome com --nome."],
      [["--nome", "Luciana"], "Informe o e-mail com --email."],
      [["--nome", "Luciana", "--email", "luciana@"], "O e-mail informado não é válido."],
      [["--nome=Luciana", "--email=sem-arroba.local"], "O e-mail informado não é válido."],
    ];
    for (const [argv, mensagem] of casos) {
      const r = await rodar(argv, sb);
      expect(r.codigo, argv.join(" ")).toBe(1);
      expect(r.saida).toContain(mensagem);
    }
    expect(sb.banco).toEqual({ usuarios: [], convites: [], perfis: [] });
  });

  it("never prints the service key", async () => {
    const sb = supabaseSimulado();
    const falha = {
      deps: () => ({
        async existeConta() {
          return false;
        },
        async convidar() {
          throw new Error(`falhou com ${CHAVE}`);
        },
      }),
    };
    const r = await rodar(["--nome", "Luciana", "--email", "luciana@teste.local"], falha);
    expect(r.codigo).toBe(1);
    expect(r.saida).toContain("Não foi possível criar a conta. Nada foi criado.");
    expect(r.saida).not.toContain(CHAVE);
    const semUrl = await rodar(["--nome", "Luciana", "--email", "l@teste.local"], sb, {
      SUPABASE_SERVICE_ROLE_KEY: CHAVE,
    });
    expect(semUrl.codigo).toBe(1);
    expect(semUrl.saida).toContain("NEXT_PUBLIC_SUPABASE_URL");
    expect(semUrl.saida).not.toContain(CHAVE);
  });
});
