import { connection } from "next/server";
import { FormLogin } from "@/components/admin/form-login";
import { mensagemDoMotivo } from "@/lib/admin/acesso";

export const instant = false;

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

const primeiro = (valor: string | string[] | undefined) => (typeof valor === "string" ? valor : "");

/** `/admin/login` (AU-01): e-mail, senha, "Entrar" e "Esqueci minha senha". */
export default async function Login({ searchParams }: { searchParams: SearchParams }) {
  await connection();
  const query = await searchParams;
  return (
    <FormLogin
      voltar={primeiro(query.voltar).slice(0, 500)}
      aviso={mensagemDoMotivo(primeiro(query.motivo))}
    />
  );
}
