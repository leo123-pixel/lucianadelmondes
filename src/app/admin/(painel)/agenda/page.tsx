import type { Metadata } from "next";
import Link from "next/link";
import { AtendimentoSelecionado } from "@/components/admin/agenda/atendimento-selecionado";
import { Aviso } from "@/components/admin/aviso";
import { BOTAO_CLARO, TITULO } from "@/components/admin/estilos";
import { Filtros } from "@/components/admin/agenda/filtros";
import { ConfirmarCancelamento, FormStatus } from "@/components/admin/agenda/form-status";
import { ListaAgendamentos } from "@/components/admin/agenda/lista-agendamentos";
import { mudarStatusAction } from "@/lib/admin/agenda/acoes";
import {
  type Agendamento,
  lerAgendamento,
  type Lista,
  listarAgendamentos,
} from "@/lib/admin/agenda/leitura";
import { AVISOS_STATUS, type ResultadoDeStatus } from "@/lib/admin/agenda/mudar-status";
import { enderecoDaAgenda, formatarDataComAno, lerFiltros } from "@/lib/admin/agenda/periodo";
import { mudancasValidas } from "@/lib/admin/agenda/status";
import { exigirEquipe } from "@/lib/admin/equipe";
import { formatTime } from "@/lib/booking/timezone";
import { parametro, type ParametrosDaUrl } from "@/lib/admin/url";
import { cx } from "@/lib/cx";

export const metadata: Metadata = { title: "Agenda" };

/** O aviso da última mudança, pelo código da URL; código desconhecido não mostra nada. */
function avisoDoStatus(codigo: string) {
  const aviso = Object.hasOwn(AVISOS_STATUS, codigo)
    ? AVISOS_STATUS[codigo as ResultadoDeStatus]
    : undefined;
  return aviso && <Aviso erro={aviso.erro}>{aviso.texto}</Aviso>;
}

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

  const codigo = parametro(params, "aviso");
  let alterar = null;
  if (aberto) {
    const opcoes = mudancasValidas(aberto.status, aberto.inicio, agora);
    const busca = enderecoDaAgenda(filtros).split("?")[1] ?? "";
    const alvo = { acao: mudarStatusAction, id: aberto.id, atual: aberto.status, busca };
    alterar =
      codigo === "confirmar" && opcoes.includes("cancelado") ? (
        <ConfirmarCancelamento
          {...alvo}
          pergunta={`Cancelar o atendimento de ${aberto.nome} em ${formatarDataComAno(aberto.inicio)} às ${formatTime(aberto.inicio)}? O paciente recebe um e-mail avisando.`}
          voltar={`${enderecoDaAgenda(filtros, { ag: aberto.id })}#atendimento`}
        />
      ) : (
        <FormStatus {...alvo} opcoes={opcoes} />
      );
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
      {/* Com o banco fora, o painel não abre: a falha ao salvar aparece aqui. */}
      {codigo === "erro" && !aberto && avisoDoStatus(codigo)}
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
        {aberto && (
          <AtendimentoSelecionado
            agendamento={aberto}
            filtros={filtros}
            aviso={avisoDoStatus(codigo)}
            alterar={alterar}
          />
        )}
      </div>
    </div>
  );
}
