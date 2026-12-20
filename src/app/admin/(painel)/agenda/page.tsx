import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { ListaAgendamentos } from "@/components/admin/agenda/lista-agendamentos";
import { PainelAtendimento } from "@/components/admin/agenda/painel-atendimento";
import { ResumoDisponibilidade } from "@/components/admin/agenda/resumo-disponibilidade";
import { alterarStatusAction } from "@/lib/admin/agenda/acoes";
import { urlDaAgenda } from "@/lib/admin/agenda/apresentacao";
import { lerAgenda } from "@/lib/admin/agenda/leitura";
import { lerFiltros, type Periodo, STATUS } from "@/lib/admin/agenda/periodo";
import { mudancasValidas, ROTULOS_STATUS } from "@/lib/admin/agenda/status";
import { cx } from "@/lib/cx";

export const metadata: Metadata = { title: "Agenda" };

const PERIODOS: { valor: Periodo; rotulo: string }[] = [
  { valor: "futuros", rotulo: "De hoje em diante" },
  { valor: "hoje", rotulo: "Hoje" },
  { valor: "7", rotulo: "Próximos 7 dias" },
  { valor: "30", rotulo: "Próximos 30 dias" },
  { valor: "passados", rotulo: "Passados" },
];

const FOCO =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-accent-text)";

const ROTULO = "font-ui text-[1.125rem] tracking-[0.08em] text-(--color-text-muted) uppercase";
const CAMPO = cx(
  "min-h-[52px] rounded-[14px] border border-(--color-border) bg-(--color-surface-raised) px-4 font-ui text-[1.125rem] text-(--color-text)",
  FOCO,
);
const PILULA = cx(
  "inline-flex min-h-[46px] items-center justify-center rounded-pill border border-(--color-border) bg-(--color-surface-raised) px-6 font-ui text-[1.125rem] tracking-[0.1em] text-(--color-text) uppercase no-underline hover:border-(--color-accent-text)",
  FOCO,
);

/**
 * `/admin/agenda` (AL-01 e AL-02): a linha do topo da captura 12 (o título e "Bloquear
 * horário"), os filtros (um formulário GET), a lista no lugar da grade (AD-045) e o painel
 * "Atendimento selecionado" ao lado, a partir de 1024 px. Abaixo disso, com um atendimento
 * escolhido, o painel ocupa o lugar da lista. Tudo vive na URL e funciona sem JavaScript.
 */
export default async function Agenda({ searchParams }: PageProps<"/admin/agenda">) {
  await connection();
  const filtros = lerFiltros(await searchParams);
  const agora = new Date();
  const dados = await lerAgenda(filtros, agora);
  const { atendimento } = dados;
  const escolhido = atendimento !== undefined;
  // Com o atendimento aberto, abaixo de 1024 px a lista some; sem ele ("não encontrado"),
  // a lista fica.
  const esconderLista = !!atendimento;

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="m-0 font-display text-[2.5rem] leading-tight font-normal uppercase">
          Agenda
        </h1>
        <Link href="/admin/agenda/bloqueios" className={PILULA}>
          Bloquear horário
        </Link>
      </header>

      {dados.regras && !esconderLista && (
        <ResumoDisponibilidade regras={dados.regras} className="lg:hidden" />
      )}

      <div
        className={cx(
          "grid items-start gap-6",
          // A partir de 1280 px o painel cresce para "Salvar status" caber ao lado do select
          // (AD-046) com o texto em 18 px; entre 1024 e 1279 px, o botão desce.
          escolhido &&
            "lg:grid-cols-[minmax(0,1fr)_minmax(0,21.5rem)] xl:grid-cols-[minmax(0,1fr)_minmax(0,25rem)]",
        )}
      >
        <div className={cx("flex min-w-0 flex-col gap-6", esconderLista && "max-lg:hidden")}>
          <form
            method="get"
            action="/admin/agenda"
            aria-label="Filtros da lista"
            className="flex flex-wrap items-end gap-4"
          >
            <div className="flex min-w-0 flex-col gap-2">
              <label htmlFor="filtro-periodo" className={ROTULO}>
                Período
              </label>
              <select
                id="filtro-periodo"
                name="periodo"
                defaultValue={filtros.periodo}
                className={CAMPO}
              >
                {PERIODOS.map((p) => (
                  <option key={p.valor} value={p.valor}>
                    {p.rotulo}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex min-w-0 flex-col gap-2">
              <label htmlFor="filtro-status" className={ROTULO}>
                Status
              </label>
              <select
                id="filtro-status"
                name="status"
                defaultValue={filtros.status ?? ""}
                className={CAMPO}
              >
                <option value="">Todos</option>
                {STATUS.map((s) => (
                  <option key={s} value={s}>
                    {ROTULOS_STATUS[s]}
                  </option>
                ))}
              </select>
            </div>
            <button type="submit" className={cx(PILULA, "cursor-pointer")}>
              Filtrar
            </button>
          </form>
          <ListaAgendamentos
            linhas={dados.linhas}
            filtros={filtros}
            temAnteriores={dados.temAnteriores}
            temProximos={dados.temProximos}
          />
        </div>

        {escolhido && (
          <div className="min-w-0 lg:sticky lg:top-12">
            <PainelAtendimento
              atendimento={atendimento}
              mudancas={
                atendimento
                  ? mudancasValidas(atendimento.status, new Date(atendimento.startsAt), agora)
                  : []
              }
              acao={alterarStatusAction}
              voltar={urlDaAgenda(filtros, { id: null })}
            />
          </div>
        )}
      </div>
    </div>
  );
}
