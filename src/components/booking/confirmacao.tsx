import { useId } from "react";
import type { Modality } from "@/lib/booking/book";
import { formatLongDateTime } from "@/lib/booking/timezone";
import { TituloPasso } from "./opcao";

export const CONFIRMACAO_COPY = {
  titulo: "Agendamento confirmado",
  presencial: "Presencial",
  teleconsulta: "Teleconsulta",
  email: (email: string) =>
    `Enviamos a confirmação para ${email}, com os links para reagendar ou cancelar.`,
  /** No lugar da frase do envio quando o e-mail não saiu (Q41). */
  semEmail:
    "Não conseguimos enviar o e-mail agora. A clínica confirma o seu horário pelo WhatsApp.",
  linkChamada: "Antes do horário, a clínica envia pelo WhatsApp o link da chamada.",
} as const;

type ConfirmacaoProps = {
  tipo: string;
  modality: Modality;
  /** Início (ISO, UTC), escrito por extenso no relógio de Campo Grande. */
  startsAt: string;
  email: string;
  /** Se o e-mail de confirmação saiu (NT-03 AC 7 e 8). */
  emailSent: boolean;
  /** Endereço da clínica, de `settings`; aparece só no presencial. */
  endereco: string;
};

const linha = "m-0 font-ui text-[1.125rem] text-(--color-text)";

/** Passo 5 (BK-03, AC 10 a 12). */
export function Confirmacao({
  tipo,
  modality,
  startsAt,
  email,
  emailSent,
  endereco,
}: ConfirmacaoProps) {
  const id = useId();
  return (
    <div className="flex flex-col gap-6" data-agendamento="confirmado">
      <TituloPasso id={`${id}-titulo`}>{CONFIRMACAO_COPY.titulo}</TituloPasso>
      <dl className="m-0 flex flex-col gap-4">
        <div>
          <dt className="font-ui text-ui tracking-[0.2em] text-(--color-text-muted) uppercase">
            Atendimento
          </dt>
          <dd className="m-0 font-body text-[1.625rem] text-(--color-text)">{tipo}</dd>
        </div>
        <div>
          <dt className="font-ui text-ui tracking-[0.2em] text-(--color-text-muted) uppercase">
            Modalidade
          </dt>
          <dd className="m-0 font-body text-[1.625rem] text-(--color-text)">
            {modality === "presencial"
              ? CONFIRMACAO_COPY.presencial
              : CONFIRMACAO_COPY.teleconsulta}
          </dd>
        </div>
        <div>
          <dt className="font-ui text-ui tracking-[0.2em] text-(--color-text-muted) uppercase">
            Data e horário
          </dt>
          <dd className="m-0 font-body text-[1.625rem] text-(--color-text)">
            {formatLongDateTime(startsAt)}
          </dd>
        </div>
        {modality === "presencial" && (
          <div>
            <dt className="font-ui text-ui tracking-[0.2em] text-(--color-text-muted) uppercase">
              Endereço
            </dt>
            <dd className="m-0 font-body text-[1.625rem] text-(--color-text)">{endereco}</dd>
          </div>
        )}
      </dl>
      <p className={linha}>
        {emailSent ? CONFIRMACAO_COPY.email(email) : CONFIRMACAO_COPY.semEmail}
      </p>
      {modality === "teleconsulta" && <p className={linha}>{CONFIRMACAO_COPY.linkChamada}</p>}
    </div>
  );
}
