import Link from "next/link";
import { type Atendimento, quando, ROTULOS_MODALIDADE } from "@/lib/admin/agenda/apresentacao";
import { STATUS_MESSAGES } from "@/lib/admin/agenda/alterar-status";
import type { StatusAgendamento } from "@/lib/admin/agenda/periodo";
import { ROTULOS_STATUS } from "@/lib/admin/agenda/status";
import { linkWhatsapp, mascararWhatsapp } from "@/lib/admin/agenda/whatsapp";
import { cx } from "@/lib/cx";
import { type AcaoStatus, FormStatus } from "./form-status";

export const NOTA_DO_PAINEL =
  "Sem dados clínicos no sistema. Lembrete por e-mail enviado 24 h antes.";

const FOCO =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-accent-text)";

/**
 * O painel "Atendimento selecionado" da captura 12 (AL-01 AC 7 a 9): nome, tipo e
 * modalidade, "Quando", o WhatsApp mascarado, "Status", "Alterar status" e o botão
 * "WhatsApp", que abre a conversa com o número completo em outra aba. Sem atendimento (o
 * `id` da URL não existe), só "Agendamento não encontrado.". Abaixo de 1024 px, o painel
 * ocupa o lugar da lista e traz "Voltar para a lista" (AL-01 AC 10).
 */
export function PainelAtendimento({
  atendimento,
  mudancas,
  acao,
  voltar,
}: {
  atendimento: Atendimento | null;
  mudancas: StatusAgendamento[];
  acao: AcaoStatus;
  /** A lista com os mesmos filtros, sem o `id`. */
  voltar: string;
}) {
  return (
    <section
      aria-labelledby="atendimento-selecionado"
      data-surface="dark"
      data-painel-atendimento=""
      className="flex flex-col gap-5 rounded-[22px] p-[26px]"
    >
      <Link
        href={voltar}
        className={cx(
          "inline-flex min-h-11 items-center gap-2 self-start font-ui text-[1.125rem] text-accent no-underline lg:hidden",
          FOCO,
        )}
      >
        <span aria-hidden="true">←</span> Voltar para a lista
      </Link>
      <h2
        id="atendimento-selecionado"
        className="m-0 font-ui text-[1.125rem] font-normal tracking-[0.2em] text-accent uppercase"
      >
        Atendimento selecionado
      </h2>
      {atendimento ? (
        <Detalhes atendimento={atendimento} mudancas={mudancas} acao={acao} />
      ) : (
        <p role="alert" className="m-0 font-ui text-[1.125rem]">
          {STATUS_MESSAGES.naoEncontrado}
        </p>
      )}
    </section>
  );
}

function Detalhes({
  atendimento,
  mudancas,
  acao,
}: {
  atendimento: Atendimento;
  mudancas: StatusAgendamento[];
  acao: AcaoStatus;
}) {
  const { dia, hora } = quando(atendimento.startsAt);
  const linha = "flex items-baseline justify-between gap-4 py-1";
  return (
    <>
      <div className="flex flex-col gap-1">
        <p data-nome="" className="m-0 font-body text-[2.25rem] leading-tight text-off-white">
          {atendimento.nome}
        </p>
        <p data-detalhes="" className="m-0 font-ui text-[1.125rem] text-cinza-nevoa">
          {atendimento.tipo} · {ROTULOS_MODALIDADE[atendimento.modalidade]}
        </p>
      </div>
      <dl className="m-0 flex flex-col gap-1 border-y border-(--color-border) py-4 font-ui text-[1.125rem]">
        <div className={linha}>
          <dt className="text-cinza-nevoa">Quando</dt>
          <dd className="m-0 text-right text-off-white tabular-nums" data-quando="">
            {dia} · {hora}
          </dd>
        </div>
        <div className={linha}>
          <dt className="text-cinza-nevoa">WhatsApp</dt>
          <dd className="m-0 text-right text-off-white" data-whatsapp="">
            {mascararWhatsapp(atendimento.whatsapp)}
          </dd>
        </div>
        <div className={linha}>
          <dt className="text-cinza-nevoa">Status</dt>
          <dd className="m-0 text-right text-accent" data-status="">
            {ROTULOS_STATUS[atendimento.status]}
          </dd>
        </div>
      </dl>
      <FormStatus
        key={atendimento.id}
        id={atendimento.id}
        status={atendimento.status}
        mudancas={mudancas}
        acao={acao}
      />
      <a
        href={linkWhatsapp(atendimento.whatsapp)}
        target="_blank"
        rel="noopener noreferrer"
        className={cx(
          "inline-flex min-h-[46px] items-center justify-center self-start rounded-pill bg-ouro px-[30px] font-ui text-[1.125rem] tracking-[0.12em] text-grafite uppercase no-underline hover:bg-ouro-luz",
          FOCO,
        )}
      >
        WhatsApp<span className="sr-only"> (abre em outra aba)</span>
      </a>
      <p className="m-0 font-ui text-[1.125rem] leading-snug text-cinza-nevoa">{NOTA_DO_PAINEL}</p>
    </>
  );
}
