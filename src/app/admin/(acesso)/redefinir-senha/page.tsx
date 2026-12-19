import { connection } from "next/server";
import { FormRedefinir, LinkInvalido } from "@/components/admin/form-senha";
import { MENSAGENS_SENHA } from "@/lib/admin/acesso";

export const instant = false;

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

const primeiro = (valor: string | string[] | undefined) => (typeof valor === "string" ? valor : "");

/**
 * `/admin/redefinir-senha` (AU-02, AC 3 a 5): aberta pelo link do e-mail de recuperação ou
 * do convite, com `token_hash` e `type`. O link só é usado no envio da senha nova: um
 * leitor de e-mail que abre o link antes da pessoa não o gasta.
 */
export default async function RedefinirSenha({ searchParams }: { searchParams: SearchParams }) {
  await connection();
  const query = await searchParams;
  const tokenHash = primeiro(query.token_hash).slice(0, 500);
  if (!tokenHash) return <LinkInvalido mensagem={MENSAGENS_SENHA.linkInvalido} />;
  return (
    <FormRedefinir
      tokenHash={tokenHash}
      tipo={primeiro(query.type) === "invite" ? "invite" : "recovery"}
    />
  );
}
