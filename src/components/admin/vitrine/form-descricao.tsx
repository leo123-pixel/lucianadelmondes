"use client";

import { useActionState } from "react";
import { TextField } from "@/components/ui/field";
import type { EstadoDescricao } from "@/lib/admin/vitrine/fotos";
import { BotaoEnviar } from "../botao-enviar";
import { TermoDestacado } from "./termo-destacado";

export type AcaoDescricao = (
  anterior: EstadoDescricao,
  dados: FormData,
) => Promise<EstadoDescricao>;

/** A descrição de uma foto, com "Salvar descrição" (VL-03, AC 4 e 10). */
export function FormDescricao({
  acao,
  modelo,
  foto,
  descricao,
}: {
  acao: AcaoDescricao;
  modelo: string;
  foto: string;
  descricao: string;
}) {
  const [estado, enviar] = useActionState(acao, { rodada: 0, descricao, erro: null });
  return (
    <form action={enviar} noValidate className="grid min-w-0 gap-3">
      <input type="hidden" name="modelo" value={modelo} />
      <input type="hidden" name="foto" value={foto} />
      <TextField
        key={estado.rodada}
        label="Descrição"
        name="descricao"
        autoComplete="off"
        required
        defaultValue={estado.descricao}
        error={estado.erro && <TermoDestacado erro={estado.erro} />}
      />
      <BotaoEnviar variant="outline">Salvar descrição</BotaoEnviar>
    </form>
  );
}
