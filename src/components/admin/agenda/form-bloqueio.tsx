"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { TextField } from "@/components/ui/field";
import type { EstadoBloqueio, ValoresBloqueio } from "@/lib/admin/agenda/bloqueios";
import { Aviso } from "../aviso";
import { BotaoEnviar } from "../botao-enviar";

type Acao = (anterior: EstadoBloqueio, dados: FormData) => Promise<EstadoBloqueio>;

const TIPOS = [
  { valor: "dias", rotulo: "Dia inteiro" },
  { valor: "horas", rotulo: "Algumas horas" },
] as const;

/**
 * A escolha entre dias e horas. O valor fica no estado: depois que o React limpa o
 * formulário no fim da ação, um rádio sem estado volta sozinho à opção de antes.
 */
function Tipo({ inicial }: { inicial: ValoresBloqueio["tipo"] }) {
  const [tipo, setTipo] = useState(inicial);
  return (
    <fieldset className="m-0 flex min-w-0 flex-wrap gap-x-8 gap-y-1 border-0 p-0">
      <legend className="font-ui text-ui uppercase">Bloquear</legend>
      {TIPOS.map(({ valor, rotulo }) => (
        <label
          key={valor}
          className="inline-flex min-h-11 cursor-pointer items-center gap-3 font-ui text-[1.125rem]"
        >
          <input
            type="radio"
            name="tipo"
            value={valor}
            checked={tipo === valor}
            onChange={() => setTipo(valor)}
            className="size-6 accent-bronze focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-accent-text)"
          />
          {rotulo}
        </label>
      ))}
    </fieldset>
  );
}

/**
 * Novo bloqueio: dias inteiros ou horas de um dia (AL-04, AC 2, 3 e 9 a 11). A escolha
 * mostra os campos dela só com CSS, então vale também sem JavaScript.
 */
export function FormBloqueio({ acao, inicial }: { acao: Acao; inicial: EstadoBloqueio }) {
  const [estado, enviar] = useActionState(acao, inicial);
  const { valores, erros, falha, versao } = estado;
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (estado.erros) formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [estado]);

  return (
    <form
      ref={formRef}
      action={enviar}
      noValidate
      aria-labelledby="novo-bloqueio"
      className="grid gap-6 rounded-card border border-(--color-border) bg-(--color-surface-raised) p-5"
    >
      <h2 id="novo-bloqueio" className="m-0 text-[1.5rem] leading-tight">
        Novo bloqueio
      </h2>
      {falha && <Aviso erro>{falha}</Aviso>}
      <input type="hidden" name="id" value={valores.id} />
      <div key={versao} className="group/bloqueio grid gap-6">
        <Tipo inicial={valores.tipo} />
        <div
          data-campos="dias"
          className="grid items-start gap-5 group-has-[[value=horas]:checked]/bloqueio:hidden sm:grid-cols-2"
        >
          <TextField
            label="Data inicial"
            name="data-inicial"
            type="date"
            defaultValue={valores.dataInicial}
            error={erros?.dataInicial}
          />
          <TextField
            label="Data final"
            name="data-final"
            type="date"
            defaultValue={valores.dataFinal}
            error={valores.tipo === "dias" ? erros?.fim : undefined}
          />
        </div>
        <div
          data-campos="horas"
          className="grid items-start gap-5 group-has-[[value=dias]:checked]/bloqueio:hidden sm:grid-cols-3"
        >
          <TextField
            label="Data"
            name="data"
            type="date"
            defaultValue={valores.data}
            error={erros?.data}
          />
          <TextField label="Início" name="inicio" type="time" defaultValue={valores.inicio} />
          <TextField
            label="Fim"
            name="fim"
            type="time"
            defaultValue={valores.fim}
            error={valores.tipo === "horas" ? erros?.fim : undefined}
          />
        </div>
        <TextField
          label="Motivo (opcional, só a equipe vê)"
          name="motivo"
          autoComplete="off"
          defaultValue={valores.motivo}
          error={erros?.motivo}
        />
      </div>
      <BotaoEnviar>Salvar bloqueio</BotaoEnviar>
    </form>
  );
}
