import type { Metadata } from "next";
import Link from "next/link";
import { AtendimentoSelecionado } from "@/components/admin/agenda/atendimento-selecionado";
import { Aviso } from "@/components/admin/agenda/aviso";
import { BOTAO_CLARO, TITULO } from "@/components/admin/agenda/estilos";
import { Filtros } from "@/components/admin/agenda/filtros";
import { ListaAgendamentos } from "@/components/admin/agenda/lista-agendamentos";
import {
  type Agendamento,
  lerAgendamento,
  type Lista,
  listarAgendamentos,
} from "@/lib/admin/agenda/leitura";
import { lerFiltros, parametro, type ParametrosDaUrl } from "@/lib/admin/agenda/periodo";
import { exigirEquipe } from "@/lib/admin/equipe";
import { cx } from "@/lib/cx";

export const metadata: Metadata = { title: "Agenda" };

/**
 * `/admin/agenda` (AL-01): a linha do topo da captura 12 e, no lugar da grade, a lista com
 * os filtros. O estado da tela fica na URL, então tudo funciona sem JavaScript.
 */
export default async function Agenda({ searchParams }: { searchParams: Promise<ParametrosDaUrl> }) {
  await exigirEquipe();
  const params = await searchParams;
  const filtros = lerFiltros(params);
  const agora = new Date();

  const id = parametro(params, "ag");

  let lista: Lista | null = null;
  let aberto: Agendamento | null = null;
  try {
    [lista, aberto] = await Promise.all([
      listarAgendamentos(filtros, agora),
      id ? lerAgendamento(id) : null,
    ]);
  } catch (error) {
    console.error("agenda: lista não carregou", error);
  }

  return (
    <div className="grid gap-6 lg:-mt-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className={TITULO}>Agenda</h1>
        <Link href="/admin/agenda/bloqueios" className={BOTAO_CLARO}>
          Bloquear horário
        </Link>
      </div>
      {id && lista && !aberto && <Aviso>Agendamento não encontrado.</Aviso>}
      <div
        className={cx(
          "grid gap-8 lg:gap-5",
          aberto && "lg:grid-cols-[minmax(0,1fr)_18.75rem] xl:grid-cols-[minmax(0,1fr)_21.4375rem]",
        )}
      >
        <section
          id="lista"
          aria-label="Lista de agendamentos"
          className="@container grid min-w-0 scroll-mt-20 content-start gap-5"
        >
          <Filtros filtros={filtros} />
          {lista ? (
            <ListaAgendamentos lista={lista} filtros={filtros} selecionado={aberto?.id} />
          ) : (
            <Aviso erro>Não foi possível carregar a agenda. Tente de novo.</Aviso>
          )}
        </section>
        {aberto && <AtendimentoSelecionado agendamento={aberto} filtros={filtros} />}
      </div>
    </div>
  );
}
