"use client";

import { type SyntheticEvent, useActionState, useEffect, useRef, useState } from "react";
import { TextField } from "@/components/ui/field";
import type { EstadoFoto } from "@/lib/admin/vitrine/fotos";
import {
  ARQUIVO_RECUSADO,
  TAMANHO_MAXIMO,
  TIPOS_ACEITOS,
} from "@/lib/admin/vitrine/regras-da-foto";
import { Aviso } from "../aviso";
import { BotaoEnviar } from "../botao-enviar";
import { TEXTO } from "../estilos";
import { TermoDestacado } from "./termo-destacado";

type Acao = (anterior: EstadoFoto, dados: FormData) => Promise<EstadoFoto>;

/** "Enviar foto" (VL-03, AC 1 a 6). */
export function FormFoto({
  acao,
  modelo,
  inicial,
}: {
  acao: Acao;
  modelo: string;
  inicial: EstadoFoto;
}) {
  const [estado, enviar] = useActionState(acao, inicial);
  // O servidor corta um arquivo grande antes do nosso código: o navegador confere primeiro.
  const [grande, setGrande] = useState(false);
  const { erros, falha } = estado;
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (estado.erros) formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [estado]);

  function conferirTamanho(evento: SyntheticEvent<HTMLFormElement>) {
    const campo = evento.currentTarget.querySelector<HTMLInputElement>('[type="file"]');
    const passa = (campo?.files?.[0]?.size ?? 0) > TAMANHO_MAXIMO;
    setGrande(passa);
    if (passa) evento.preventDefault();
  }

  const erroDoArquivo = grande ? ARQUIVO_RECUSADO : erros?.arquivo?.mensagem;
  return (
    <form
      ref={formRef}
      action={enviar}
      onSubmit={conferirTamanho}
      noValidate
      aria-labelledby="enviar-foto"
      className="grid min-w-0 gap-5"
    >
      <h3 id="enviar-foto" className="m-0 text-[1.375rem] leading-tight">
        Enviar foto
      </h3>
      <p className={TEXTO}>
        Só fotos autorizadas pela Beltone, em JPG, PNG ou WebP de até 4 MB. A descrição é lida para
        quem não pode ver a foto.
      </p>
      {falha && <Aviso erro>{falha}</Aviso>}
      <input type="hidden" name="modelo" value={modelo} />
      <input type="hidden" name="id" value={estado.id} />
      <div key={estado.rodada} className="grid min-w-0 gap-5">
        <TextField
          label="Arquivo da foto"
          name="arquivo"
          type="file"
          accept={TIPOS_ACEITOS.join()}
          required
          error={erroDoArquivo}
          onChange={() => setGrande(false)}
        />
        <TextField
          label="Descrição da foto"
          name="descricao"
          autoComplete="off"
          required
          defaultValue={estado.descricao}
          error={erros?.descricao && <TermoDestacado erro={erros.descricao} />}
        />
      </div>
      <BotaoEnviar variant="outline">Enviar foto</BotaoEnviar>
    </form>
  );
}
