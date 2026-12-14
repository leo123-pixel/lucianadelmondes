"use client";

import Link from "next/link";
import { type ReactNode, useId } from "react";
import { CheckboxField, TextField } from "@/components/ui/field";
import { BOOKING_FIELDS } from "@/lib/booking/fields";
import type { BookingFieldErrors, PatientInput } from "@/lib/booking/validate";
import { TituloPasso } from "./opcao";

export const DADOS_COPY = { titulo: "Seus dados" } as const;

type DadosStepProps = {
  /** O que o visitante digitou: fica guardado ao voltar e quando o envio falha. */
  valores: PatientInput;
  onMudar: (valores: PatientInput) => void;
  erros?: BookingFieldErrors;
  /** Título do passo; a landing usa o seu, ou nenhum. */
  titulo?: ReactNode | null;
  acoes?: ReactNode;
};

/**
 * Passo 4 (BK-03, AC 7; BK-04): Nome, WhatsApp, E-mail e o aceite com link para a
 * política, o campo-armadilha escondido e o erro de cada campo ao lado dele. Os campos
 * vão dentro do `<form>` de quem usa o passo.
 */
export function DadosStep({
  valores,
  onMudar,
  erros = {},
  titulo = DADOS_COPY.titulo,
  acoes,
}: DadosStepProps) {
  const id = useId();
  const mudar = <K extends keyof PatientInput>(campo: K, valor: PatientInput[K]) =>
    onMudar({ ...valores, [campo]: valor });

  return (
    <div className="relative flex flex-col gap-6">
      {titulo !== null && <TituloPasso id={`${id}-titulo`}>{titulo}</TituloPasso>}
      <TextField
        label="Nome"
        name={BOOKING_FIELDS.name}
        autoComplete="name"
        placeholder="Como prefere ser chamado"
        required
        value={valores.name}
        onChange={(e) => mudar("name", e.target.value)}
        error={erros.name}
      />
      <TextField
        label="WhatsApp"
        name={BOOKING_FIELDS.whatsapp}
        type="tel"
        inputMode="tel"
        autoComplete="tel-national"
        placeholder="(67) 9 0000-0000"
        required
        value={valores.whatsapp}
        onChange={(e) => mudar("whatsapp", e.target.value)}
        error={erros.whatsapp}
      />
      <TextField
        label="E-mail"
        name={BOOKING_FIELDS.email}
        type="email"
        inputMode="email"
        autoComplete="email"
        required
        value={valores.email}
        onChange={(e) => mudar("email", e.target.value)}
        error={erros.email}
      />
      <CheckboxField
        name={BOOKING_FIELDS.consent}
        checked={valores.consent}
        onChange={(e) => mudar("consent", e.target.checked)}
        error={erros.consent}
        label={
          <>
            Li e aceito a{" "}
            <Link
              href="/privacidade"
              className="inline-flex min-h-11 items-center text-accent underline underline-offset-4"
            >
              Política de privacidade
            </Link>
          </>
        }
      />

      {/* Campo-armadilha: fora da tela e da leitura de tela (honeypot.ts). */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          Não preencha
          <input
            type="text"
            name={BOOKING_FIELDS.honeypot}
            tabIndex={-1}
            autoComplete="off"
            className="size-11"
          />
        </label>
      </div>
      {acoes}
    </div>
  );
}
