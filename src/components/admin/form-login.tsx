"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/field";
import type { EstadoLogin } from "@/lib/admin/acesso";
import { entrarAction } from "@/lib/admin/acoes";

const INICIAL: EstadoLogin = { status: "idle" };

/**
 * Formulário de login (AU-01). Um `<form action>` sobre a Server Action: funciona sem
 * JavaScript. O erro é uma frase só, sem dizer se foi o e-mail ou a senha; o e-mail volta.
 */
export function FormLogin({ voltar, aviso }: { voltar: string; aviso: string | null }) {
  const [estado, acao, enviando] = useActionState(entrarAction, INICIAL);
  const erro = estado.status === "erro" ? estado : null;

  return (
    <div className="flex flex-col gap-8">
      <h1 className="m-0 text-center text-[2rem] leading-tight">Entrar no painel</h1>
      {aviso && !erro && (
        <p role="status" className="m-0 font-ui text-[1.125rem] text-(--color-text)" data-aviso="">
          {aviso}
        </p>
      )}
      {erro && (
        <p
          role="alert"
          className="m-0 font-ui text-[1.125rem] text-(--color-accent-text)"
          data-erro=""
        >
          {erro.mensagem}
        </p>
      )}
      <form key={erro?.email ?? ""} action={acao} className="flex flex-col gap-6" noValidate>
        <input type="hidden" name="voltar" value={voltar} />
        <TextField
          label="E-mail"
          name="email"
          type="email"
          autoComplete="username"
          required
          defaultValue={erro?.email ?? ""}
        />
        <TextField
          label="Senha"
          name="senha"
          type="password"
          autoComplete="current-password"
          required
        />
        <Button type="submit" disabled={enviando} className="w-full">
          Entrar
        </Button>
      </form>
      <Link
        href="/admin/recuperar-senha"
        className="inline-flex min-h-11 items-center self-center font-ui text-[1.125rem] text-accent underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--color-accent-text)"
      >
        Esqueci minha senha
      </Link>
    </div>
  );
}
