"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { CheckboxField, SelectField, TextField } from "@/components/ui/field";
import { registrarPedidoDeAparelho } from "@/lib/analytics/conversoes";
import { submitLead } from "@/lib/leads/actions";
import type { LeadFormValues, LeadState } from "@/lib/leads/create-lead";
import { LEAD_FIELDS, type LeadSource, UTM_KEYS } from "@/lib/leads/form";

export type LeadFormProps = {
  /**
   * Os modelos que o visitante pode escolher em "Aparelho de interesse". O `slug` vai na
   * conversão (`model`), o mesmo valor do agendamento (`?modelo=`).
   */
  modelos: { id: string; name: string; slug: string }[];
  /** Na página do modelo, o modelo da página já vem escolhido (AP-04, AC 2). */
  modeloId?: string;
  source: LeadSource;
  pagePath: string;
  /** Os `utm_*` do endereço da página, que o lead guarda (AP-04, AC 3). */
  utm?: Record<string, string>;
  submitLabel?: string;
};

const INITIAL: LeadState = { status: "idle" };

/**
 * Formulário de lead (AP-04): Nome, WhatsApp, Aparelho de interesse e o aceite, e nada
 * mais à vista. É um `<form action>` sobre uma Server Action: funciona sem JavaScript.
 */
export function LeadForm({
  modelos,
  modeloId,
  source,
  pagePath,
  utm = {},
  submitLabel = "Quero conhecer este aparelho",
}: LeadFormProps) {
  const [state, action, pending] = useActionState(submitLead, INITIAL);
  // O aparelho escolhido no envio, para a conversão; e o último sucesso já registrado.
  const escolhido = useRef("");
  const registrado = useRef<LeadState | null>(null);

  // Conversão só no sucesso, uma vez por envio (CV-01, AC 4 e 7).
  useEffect(() => {
    if (state.status !== "success" || registrado.current === state) return;
    registrado.current = state;
    const modelo = modelos.find((m) => m.id === escolhido.current)?.slug;
    registrarPedidoDeAparelho({ model: modelo, utm });
  }, [state, modelos, utm]);

  if (state.status === "success") {
    return (
      <p role="status" className="m-0 text-lead" data-lead="confirmado">
        {state.message}
      </p>
    );
  }

  // Fora do sucesso, o que foi digitado volta para os campos.
  const values: LeadFormValues | undefined = "values" in state ? state.values : undefined;
  const errors = state.status === "invalid" ? state.errors : {};
  const message =
    state.status === "rate_limited" || state.status === "error" ? state.message : null;

  return (
    // A chave muda com o que voltou do servidor: o formulário remonta com esses valores,
    // porque o reset automático do React voltaria a lista ao modelo anterior.
    <form
      key={JSON.stringify(values ?? null)}
      action={action}
      onSubmit={(e) => {
        escolhido.current = String(new FormData(e.currentTarget).get(LEAD_FIELDS.modelId) ?? "");
      }}
      className="relative flex flex-col gap-6"
      data-lead="formulario"
      noValidate
    >
      <TextField
        label="Nome"
        name={LEAD_FIELDS.name}
        autoComplete="name"
        required
        defaultValue={values?.name ?? ""}
        error={errors.name}
      />
      <TextField
        label="WhatsApp"
        name={LEAD_FIELDS.whatsapp}
        type="tel"
        inputMode="tel"
        autoComplete="tel-national"
        required
        defaultValue={values?.whatsapp ?? ""}
        error={errors.whatsapp}
      />
      <SelectField
        label="Aparelho de interesse"
        name={LEAD_FIELDS.modelId}
        defaultValue={values?.modelId ?? modeloId ?? ""}
        options={[
          { value: "", label: "Ainda não sei" },
          ...modelos.map((m) => ({ value: m.id, label: m.name })),
        ]}
      />
      <CheckboxField
        name={LEAD_FIELDS.consent}
        defaultChecked={values?.consent ?? false}
        error={errors.consent}
        label={
          <>
            Li e aceito a{" "}
            <Link
              href="/privacidade"
              className="inline-flex min-h-11 items-center text-accent underline underline-offset-4"
            >
              política de privacidade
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
            name={LEAD_FIELDS.honeypot}
            tabIndex={-1}
            autoComplete="off"
            className="size-11"
          />
        </label>
      </div>
      <input type="hidden" name={LEAD_FIELDS.source} value={source} />
      <input type="hidden" name={LEAD_FIELDS.pagePath} value={pagePath} />
      {UTM_KEYS.filter((key) => utm[key]).map((key) => (
        <input key={key} type="hidden" name={key} value={utm[key]} />
      ))}

      {message && (
        <p role="alert" className="m-0 font-ui text-[1rem] text-(--color-accent-text)">
          {message}
        </p>
      )}
      {/* O botão fala na voz do visitante ("Quero conhecer", "Enviar meu contato"). */}
      <Button type="submit" disabled={pending} className="w-full" data-voz-visitante="">
        {submitLabel}
      </Button>
    </form>
  );
}
