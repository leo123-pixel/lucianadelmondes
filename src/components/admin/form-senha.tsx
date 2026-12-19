"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/field";
import type { EstadoPedido, EstadoTroca, TipoDoLink } from "@/lib/admin/acesso";
import { pedirLinkAction, trocarSenhaAction } from "@/lib/admin/acoes";

const titulo = "m-0 text-center text-[2rem] leading-tight";
const linkClasse =
  "inline-flex min-h-11 items-center self-center font-ui text-[1.125rem] text-accent underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--color-accent-text)";

function VoltarAoLogin() {
  return (
    <Link href="/admin/login" className={linkClasse}>
      Voltar para o login
    </Link>
  );
}

/** "Esqueci minha senha" (AU-02, AC 1 e 6): a mesma resposta, exista a conta ou não. */
export function FormRecuperar() {
  const [estado, acao, enviando] = useActionState<EstadoPedido, FormData>(pedirLinkAction, {
    status: "idle",
  });
  return (
    <div className="flex flex-col gap-8">
      <h1 className={titulo}>Criar nova senha</h1>
      {estado.status === "enviado" ? (
        <p
          role="status"
          className="m-0 font-ui text-[1.125rem] text-(--color-text)"
          data-enviado=""
        >
          {estado.mensagem}
        </p>
      ) : (
        <>
          <p className="m-0 font-ui text-[1.125rem] text-(--color-text)">
            Informe o e-mail da sua conta. Mandamos um link para você criar uma nova senha.
          </p>
          <form action={acao} className="flex flex-col gap-6" noValidate>
            <TextField
              label="E-mail"
              name="email"
              type="email"
              autoComplete="username"
              required
              error={estado.status === "invalido" ? estado.erro : undefined}
            />
            <Button type="submit" disabled={enviando} className="w-full">
              Enviar link
            </Button>
          </form>
        </>
      )}
      <VoltarAoLogin />
    </div>
  );
}

/** O link do e-mail que não vale mais (AU-02, AC 4), com o caminho para pedir outro. */
export function LinkInvalido({ mensagem }: { mensagem: string }) {
  return (
    <div className="flex flex-col gap-8">
      <h1 className={titulo}>Criar nova senha</h1>
      <p
        role="alert"
        className="m-0 font-ui text-[1.125rem] text-(--color-accent-text)"
        data-link-invalido=""
      >
        {mensagem}
      </p>
      <Link href="/admin/recuperar-senha" className={linkClasse}>
        Pedir um novo link
      </Link>
    </div>
  );
}

/** Senha nova duas vezes (AU-02, AC 3 e 5), com o motivo junto do campo. */
export function FormRedefinir({ tokenHash, tipo }: { tokenHash: string; tipo: TipoDoLink }) {
  const [estado, acao, enviando] = useActionState<EstadoTroca, FormData>(trocarSenhaAction, {
    status: "idle",
  });
  if (estado.status === "link") return <LinkInvalido mensagem={estado.mensagem} />;
  const erros = estado.status === "campos" ? estado.erros : {};
  return (
    <div className="flex flex-col gap-8">
      <h1 className={titulo}>Criar nova senha</h1>
      <p className="m-0 font-ui text-[1.125rem] text-(--color-text)">
        A senha precisa ter pelo menos 10 caracteres.
      </p>
      <form action={acao} className="flex flex-col gap-6" noValidate>
        <input type="hidden" name="token_hash" value={tokenHash} />
        <input type="hidden" name="type" value={tipo} />
        <TextField
          label="Nova senha"
          name="senha"
          type="password"
          autoComplete="new-password"
          required
          minLength={10}
          error={erros.senha}
        />
        <TextField
          label="Repita a nova senha"
          name="repetir"
          type="password"
          autoComplete="new-password"
          required
          error={erros.repetir}
        />
        <Button type="submit" disabled={enviando} className="w-full">
          Salvar nova senha
        </Button>
      </form>
    </div>
  );
}
