"use client";

import Link from "next/link";
import { useFormStatus } from "react-dom";
import { Button } from "@/components/ui/button";
import { SelectField } from "@/components/ui/field";
import { ROTULO_STATUS, type StatusAgendamento } from "@/lib/admin/agenda/status";
import { LINK } from "./estilos";

export type AcaoDeFormulario = (dados: FormData) => void | Promise<void>;

/** O envio desligado enquanto a gravação corre: o segundo clique não manda de novo. */
export function BotaoEnviar({
  children,
  variant = "primary",
}: {
  children: string;
  variant?: "primary" | "outline";
}) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" variant={variant} disabled={pending} className="justify-self-start">
      {children}
    </Button>
  );
}

type Alvo = {
  acao: AcaoDeFormulario;
  id: string;
  /** O status que a tela mostra; o banco só grava se ainda for esse. */
  atual: StatusAgendamento;
  /** A busca da URL, para voltar à mesma lista. */
  busca: string;
};

function Ocultos({ id, atual, busca }: Omit<Alvo, "acao">) {
  return (
    <>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="de" value={atual} />
      <input type="hidden" name="busca" value={busca} />
    </>
  );
}

/** "Alterar status" (AL-02, AC 1 e 2): o status atual e só as mudanças válidas. */
export function FormStatus({ acao, opcoes, ...alvo }: Alvo & { opcoes: StatusAgendamento[] }) {
  return (
    <form action={acao} className="grid gap-4">
      <Ocultos {...alvo} />
      <SelectField
        key={alvo.atual}
        label="Alterar status"
        name="para"
        defaultValue={alvo.atual}
        disabled={opcoes.length === 0}
        options={[alvo.atual, ...opcoes].map((s) => ({ value: s, label: ROTULO_STATUS[s] }))}
      />
      {opcoes.length > 0 && <BotaoEnviar variant="outline">Salvar status</BotaoEnviar>}
    </form>
  );
}

/** A confirmação antes de cancelar (AL-02, AC 4), numa tela que também abre sem JavaScript. */
export function ConfirmarCancelamento({
  acao,
  pergunta,
  voltar,
  ...alvo
}: Alvo & { pergunta: string; voltar: string }) {
  return (
    <form action={acao} className="grid gap-4" aria-label="Cancelar atendimento">
      <Ocultos {...alvo} />
      <input type="hidden" name="para" value="cancelado" />
      <input type="hidden" name="confirmado" value="1" />
      <p className="m-0" role="alert">
        {pergunta}
      </p>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <BotaoEnviar>Cancelar atendimento</BotaoEnviar>
        <Link href={voltar} className={LINK}>
          Voltar
        </Link>
      </div>
    </form>
  );
}
