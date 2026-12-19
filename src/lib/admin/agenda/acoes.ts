"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { getServerEnv } from "@/env";
import { exigirEquipe } from "@/lib/admin/equipe";
import { createMailer } from "@/lib/email/mailer";
import { notifyCancelledByClinic } from "@/lib/notifications/notify";
import { emailSettings } from "@/lib/notifications/settings";
import { createClient } from "@/lib/supabase/server";
import {
  type AlterarStatusDeps,
  alterarStatusDoFormulario,
  type EstadoStatus,
  type RespostaMudanca,
} from "./alterar-status";
import { type EstadoDisponibilidade, salvarDisponibilidade } from "./disponibilidade";

const TEMPO_DO_BANCO = 5000;

/**
 * A página do painel de onde a Server Action veio (o `Referer` do mesmo site), para a sessão
 * vencida levar ao login com `voltar` (edge case do spec, regra do E7).
 */
async function paginaDeOrigem(): Promise<string | undefined> {
  const referer = (await headers()).get("referer");
  if (!referer) return undefined;
  try {
    const url = new URL(referer);
    return url.pathname.startsWith("/admin/") ? `${url.pathname}${url.search}` : undefined;
  } catch {
    return undefined;
  }
}

async function depsDoStatus(): Promise<AlterarStatusDeps> {
  const supabase = await createClient();
  const env = getServerEnv();
  return {
    async mudarStatus(id, de, para) {
      const { data, error } = await supabase
        .rpc("change_appointment_status", { p_id: id, p_de: de, p_para: para })
        .abortSignal(AbortSignal.timeout(TEMPO_DO_BANCO));
      if (error) throw error;
      return data as RespostaMudanca;
    },
    async carregar(id) {
      const { data, error } = await supabase
        .from("appointments")
        .select("id, starts_at, modality, patients(name, email), appointment_types(name)")
        .eq("id", id)
        .maybeSingle();
      if (error) throw error;
      if (!data) return null;
      return {
        appointmentId: data.id,
        name: data.patients?.name ?? "",
        email: data.patients?.email ?? null,
        typeName: data.appointment_types?.name ?? "",
        modality: data.modality,
        startsAt: data.starts_at,
      };
    },
    avisarCancelamento: (aviso) =>
      notifyCancelledByClinic(aviso, {
        mailer: createMailer(env),
        settings: () => emailSettings(),
        siteUrl: env.NEXT_PUBLIC_SITE_URL,
        now: () => new Date(),
      }),
  };
}

/**
 * "Salvar status", "Cancelar atendimento" e "Voltar" do painel (AL-02). A sessão é
 * conferida antes de tudo: vencida, vai ao login sem gravar nada.
 */
export async function alterarStatusAction(
  _anterior: EstadoStatus,
  formData: FormData,
): Promise<EstadoStatus> {
  await exigirEquipe(undefined, await paginaDeOrigem());
  const estado = await alterarStatusDoFormulario(formData, await depsDoStatus());
  // A lista e o painel mostram o status gravado (o novo, ou o que mudou em outra janela).
  if (estado.status === "ok" || estado.status === "changed") revalidatePath("/admin/agenda");
  return estado;
}

/**
 * "Salvar disponibilidade", "Adicionar faixa" e "Remover" (AL-03). Salvo, o cartão do menu
 * e a página mostram as regras novas; o site já as lê na próxima consulta de horários.
 */
export async function salvarDisponibilidadeAction(
  _anterior: EstadoDisponibilidade,
  formData: FormData,
): Promise<EstadoDisponibilidade> {
  await exigirEquipe(undefined, await paginaDeOrigem());
  const supabase = await createClient();
  const estado = await salvarDisponibilidade(formData, {
    async salvar(faixas, antecedencia, reagendar, intervalo) {
      const { error } = await supabase
        .rpc("save_availability", {
          p_faixas: faixas,
          p_antecedencia: antecedencia,
          p_reagendar: reagendar,
          p_intervalo: intervalo,
        })
        .abortSignal(AbortSignal.timeout(TEMPO_DO_BANCO));
      if (error) throw error;
    },
    async agendamentosFuturos(agora) {
      const { data, error } = await supabase
        .from("appointments")
        .select("starts_at, ends_at, status")
        .gte("starts_at", agora.toISOString())
        .neq("status", "cancelado");
      if (error) throw error;
      return data.map((a) => ({ startsAt: a.starts_at, endsAt: a.ends_at, status: a.status }));
    },
    agora: () => new Date(),
  });
  if (estado.status === "saved") revalidatePath("/admin", "layout");
  return estado;
}
