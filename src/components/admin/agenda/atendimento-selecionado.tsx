import Link from "next/link";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { conversa, mascarar } from "@/lib/admin/agenda/contato";
import type { Agendamento } from "@/lib/admin/agenda/leitura";
import { enderecoDaAgenda, type Filtros, formatarQuando } from "@/lib/admin/agenda/periodo";
import { ROTULO_STATUS } from "@/lib/admin/agenda/status";
import { LINK } from "./estilos";
import { MODALIDADE } from "./lista-agendamentos";

function Dado({ termo, children }: { termo: string; children: ReactNode }) {
  return (
    <div className="flex flex-wrap justify-between gap-x-4">
      <dt className="text-cinza-nevoa">{termo}</dt>
      <dd className="m-0">{children}</dd>
    </div>
  );
}

const LINHA = "border-t border-(--color-border) pt-4";

/**
 * O painel "Atendimento selecionado" da captura 12 (AL-01, AC 7 a 10). Sem "Reagendar"
 * (Etapa 2). `alterar` é o formulário de "Alterar status". Abaixo de 1024 px fica abaixo
 * da lista, com "Voltar para a lista".
 */
export function AtendimentoSelecionado({
  agendamento: a,
  filtros,
  aviso,
  alterar,
}: {
  agendamento: Agendamento;
  filtros: Filtros;
  aviso?: ReactNode;
  alterar?: ReactNode;
}) {
  return (
    <section
      id="atendimento"
      tabIndex={-1}
      aria-labelledby="atendimento-titulo"
      className="grid min-w-0 scroll-mt-20 content-start gap-4 outline-none"
    >
      {aviso}
      <div
        data-surface="dark"
        className="grid gap-4 rounded-card p-[26px] font-ui text-[1.125rem] leading-normal"
      >
        <h2
          id="atendimento-titulo"
          className="m-0 font-ui text-ui leading-normal font-normal text-accent"
        >
          Atendimento selecionado
        </h2>
        <div>
          <p className="m-0 font-body text-[2.125rem] leading-tight font-semibold break-words text-off-white">
            {a.nome}
          </p>
          <p className="m-0 text-cinza-nevoa">{`${a.tipo} · ${MODALIDADE[a.modalidade]}`}</p>
        </div>
        <dl className={`m-0 grid gap-1 ${LINHA}`}>
          <Dado termo="Quando">{formatarQuando(a.inicio)}</Dado>
          <Dado termo="WhatsApp">{mascarar(a.whatsapp)}</Dado>
          <Dado termo="Status">
            <span className="text-accent">{ROTULO_STATUS[a.status]}</span>
          </Dado>
        </dl>
        {alterar && <div className={LINHA}>{alterar}</div>}
        <Button
          href={conversa(a.whatsapp)}
          target="_blank"
          rel="noopener noreferrer"
          className="justify-self-start"
        >
          WhatsApp
        </Button>
        <p className="m-0 text-cinza-nevoa">
          Sem dados clínicos no sistema. Lembrete por e-mail enviado 24 h antes.
        </p>
      </div>
      <Link href={`${enderecoDaAgenda(filtros)}#lista`} className={`${LINK} lg:hidden`}>
        Voltar para a lista
      </Link>
    </section>
  );
}
