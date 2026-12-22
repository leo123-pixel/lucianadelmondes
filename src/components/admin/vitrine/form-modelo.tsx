"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { CheckboxField, TextAreaField, TextField } from "@/components/ui/field";
import type { AppDaVitrine } from "@/lib/admin/vitrine/leitura";
import {
  type CampoDeLinhas,
  type CampoDeTexto,
  CONEXOES,
  ESTILOS,
  GRAUS,
} from "@/lib/admin/vitrine/modelo";
import type { EstadoModelo } from "@/lib/admin/vitrine/salvar-modelo";
import { Aviso } from "../aviso";
import { BotaoEnviar } from "../botao-enviar";
import { TermoDestacado } from "./termo-destacado";

type Acao = (anterior: EstadoModelo, dados: FormData) => Promise<EstadoModelo>;

/** Uma caixa de marcar com texto de 18 px. */
function Caixa(props: { name: string; value?: string; rotulo: string; marcada: boolean }) {
  return (
    <CheckboxField
      name={props.name}
      value={props.value}
      defaultChecked={props.marcada}
      label={<span className="text-[1.125rem]">{props.rotulo}</span>}
    />
  );
}

function Grupo({
  titulo,
  name,
  opcoes,
  marcadas,
}: {
  titulo: string;
  name: string;
  opcoes: readonly { valor: string; rotulo: string }[];
  marcadas: string[];
}) {
  return (
    <fieldset className="m-0 min-w-0 border-0 p-0">
      <legend className="font-ui text-ui uppercase">{titulo}</legend>
      <div className="flex flex-wrap gap-x-8">
        {opcoes.map((o) => (
          <Caixa
            key={o.valor}
            name={name}
            value={o.valor}
            rotulo={o.rotulo}
            marcada={marcadas.includes(o.valor)}
          />
        ))}
      </div>
    </fieldset>
  );
}

type Props = { acao: Acao; inicial: EstadoModelo; apps: AppDaVitrine[] };

/**
 * Os textos e as características do modelo (VL-02), sem campo de preço (AD-002). `vez` muda
 * a cada gravação e abre o formulário com o que foi salvo. Fora isso, a página pode ser lida
 * de novo (outra janela, uma foto enviada) sem trocar o que a pessoa está digitando.
 */
export function FormModelo({ vez, ...props }: Props & { vez: string }) {
  const [aberta, setAberta] = useState(vez);
  if (vez && vez !== aberta) setAberta(vez);
  return <Formulario key={aberta} {...props} />;
}

function Formulario({ acao, inicial, apps }: Props) {
  const [estado, enviar] = useActionState(acao, inicial);
  const { valores, erros, falha, rodada, versao } = estado;
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (estado.erros) formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [estado]);

  const campo = (name: CampoDeTexto | CampoDeLinhas) => {
    const erro = erros?.[name];
    return {
      name,
      defaultValue: valores[name],
      error: erro && <TermoDestacado erro={erro} />,
      autoComplete: "off",
    };
  };

  return (
    <form
      ref={formRef}
      action={enviar}
      noValidate
      aria-labelledby="dados-do-modelo"
      className="grid min-w-0 gap-6 rounded-card border border-(--color-border) bg-(--color-surface-raised) p-5 lg:p-6"
    >
      <h2 id="dados-do-modelo" className="m-0 text-[1.5rem] leading-tight">
        Dados do modelo
      </h2>
      {falha && <Aviso erro>{falha}</Aviso>}
      <input type="hidden" name="id" value={valores.id} />
      <input type="hidden" name="versao" value={versao} />
      <div key={rodada} className="grid min-w-0 gap-6">
        <div className="grid items-start gap-5 sm:grid-cols-2">
          <TextField label="Nome" required {...campo("nome")} />
          <TextField label="Rótulo" {...campo("rotulo")} />
        </div>
        <TextAreaField label="Resumo" required rows={2} {...campo("resumo")} />
        <TextAreaField label="Descrição" rows={6} {...campo("descricao")} />
        <TextAreaField label="Para quem é indicado" rows={2} {...campo("indicacao")} />
        <TextField label="Nível de tecnologia" {...campo("nivel")} />
        <Grupo titulo="Grau de perda" name="graus" opcoes={GRAUS} marcadas={valores.graus} />
        <Grupo titulo="Estilos" name="estilos" opcoes={ESTILOS} marcadas={valores.estilos} />
        <div className="grid items-start gap-5 sm:grid-cols-2">
          <TextAreaField
            label="Recursos"
            hint="Escreva um por linha."
            rows={6}
            {...campo("recursos")}
          />
          <TextAreaField label="Cores" hint="Escreva uma por linha." rows={6} {...campo("cores")} />
        </div>
        <Grupo titulo="Conexão" name="conexoes" opcoes={CONEXOES} marcadas={valores.conexoes} />
        <div className="flex flex-wrap gap-x-8">
          <Caixa name="recarregavel" rotulo="Recarregável" marcada={valores.recarregavel} />
          <Caixa name="discreto" rotulo="Discreto" marcada={valores.discreto} />
        </div>
        <Grupo
          titulo="Apps compatíveis"
          name="apps"
          opcoes={apps.map((a) => ({ valor: a.id, rotulo: a.nome }))}
          marcadas={valores.apps}
        />
      </div>
      <BotaoEnviar>Salvar modelo</BotaoEnviar>
    </form>
  );
}
