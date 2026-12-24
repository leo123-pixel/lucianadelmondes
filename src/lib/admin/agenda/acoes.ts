"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getServerEnv } from "@/env";
import { exigirEquipe } from "@/lib/admin/equipe";
import { createMailer } from "@/lib/email/mailer";
import { notifyCancelledByClinic } from "@/lib/notifications/notify";
import { emailSettings } from "@/lib/notifications/settings";
import { createClient } from "@/lib/supabase/server";
import { apagarBloqueio, type EstadoBloqueio, lerBloqueio, salvarBloqueio } from "./bloqueios";
import { type EstadoDisponibilidade, salvarDisponibilidade } from "./disponibilidade";
import { ehUuid, prazoDoBanco } from "../banco";
import { lerAgendamento, lerBloqueioGravado } from "./leitura";
import { mudarStatus } from "./mudar-status";
import { enderecoDaAgenda, lerFiltros } from "./periodo";

const texto = (dados: FormData, nome: string) => {
  const valor = dados.get(nome);
  return typeof valor === "string" ? valor : "";
};

const RECUSADA_PELO_BANCO = "23514"; // check_violation do trigger de status

const ID_REPETIDO = "23505"; // unique_violation: o bloqueio já foi gravado

/** "Salvar status" e "Cancelar atendimento" (AL-02). Volta à mesma lista, com o painel aberto. */
export async function mudarStatusAction(dados: FormData) {
  await exigirEquipe();
  const supabase = await createClient();
  const id = texto(dados, "id");
  const env = getServerEnv();

  const resultado = await mudarStatus(
    {
      id,
      de: texto(dados, "de"),
      para: texto(dados, "para"),
      confirmado: texto(dados, "confirmado") === "1",
    },
    {
      ler: (alvo) => lerAgendamento(alvo, supabase),
      async gravar(alvo, de, para) {
        const { data, error } = await supabase
          .from("appointments")
          .update({ status: para })
          .eq("id", alvo)
          .eq("status", de)
          .select("id")
          .abortSignal(prazoDoBanco());
        if (error?.code === RECUSADA_PELO_BANCO) return false;
        if (error) throw error;
        return data.length === 1;
      },
      async avisarPaciente(a) {
        const { emailSent } = await notifyCancelledByClinic(
          {
            appointmentId: a.id,
            typeName: a.tipo,
            modality: a.modalidade,
            startsAt: a.inicio,
            name: a.nome,
            email: a.email,
          },
          {
            mailer: createMailer(env),
            settings: () => emailSettings(),
            siteUrl: env.NEXT_PUBLIC_SITE_URL,
            now: () => new Date(),
          },
        );
        return emailSent;
      },
      agora: () => new Date(),
    },
  );

  const filtros = lerFiltros(Object.fromEntries(new URLSearchParams(texto(dados, "busca"))));
  revalidatePath("/admin/agenda");
  redirect(
    `${enderecoDaAgenda(filtros, {
      ag: id,
      ...(resultado === "sem-mudanca" || resultado === "nao-encontrado"
        ? {}
        : { aviso: resultado }),
    })}#atendimento`,
  );
}

/** "Salvar disponibilidade" (AL-03): faixas e regras numa transação do banco. */
export async function salvarDisponibilidadeAction(
  anterior: EstadoDisponibilidade,
  dados: FormData,
): Promise<EstadoDisponibilidade> {
  await exigirEquipe();
  const supabase = await createClient();
  const estado = await salvarDisponibilidade(dados, anterior.versao, {
    async gravar(regras) {
      const { error } = await supabase
        .rpc("save_availability", {
          p_rules: regras.faixas.map((f) => ({
            weekday: f.dia,
            start_time: f.inicio,
            end_time: f.fim,
          })),
          p_min_notice: regras.antecedencia,
          p_deadline: regras.prazo,
          p_step: regras.passo,
        })
        .abortSignal(prazoDoBanco());
      if (error) throw error;
    },
  });
  if (estado) return estado;
  // O cartão do menu mostra as regras: o layout também é lido de novo.
  revalidatePath("/admin", "layout");
  // O valor muda a cada gravação: a página abre o formulário de novo com o que foi salvo.
  redirect(`/admin/agenda/disponibilidade?salva=${Date.now().toString(36)}`);
}

/** "Salvar bloqueio" (AL-04). */
export async function salvarBloqueioAction(
  anterior: EstadoBloqueio,
  dados: FormData,
): Promise<EstadoBloqueio> {
  const { userId } = await exigirEquipe();
  const supabase = await createClient();
  const valores = lerBloqueio(dados);
  const resultado = await salvarBloqueio(
    { ...valores, id: ehUuid(valores.id) ? valores.id : randomUUID() },
    anterior.versao,
    {
      async inserir(b) {
        const { error } = await supabase
          .from("blocks")
          .insert({
            id: b.id,
            starts_at: b.inicio,
            ends_at: b.fim,
            reason: b.motivo,
            created_by: userId,
          })
          .abortSignal(prazoDoBanco());
        if (error?.code === ID_REPETIDO) return false;
        if (error) throw error;
        return true;
      },
      ler: (id) => lerBloqueioGravado(id, supabase),
      novoId: randomUUID,
      agora: () => new Date(),
    },
  );
  if (!("salvo" in resultado)) return resultado;
  revalidatePath("/admin/agenda", "layout");
  redirect(`/admin/agenda/bloqueios?salvo=${resultado.salvo}`);
}

/** "Apagar bloqueio", depois da confirmação (AL-04, AC 7 e 8). */
export async function apagarBloqueioAction(dados: FormData) {
  await exigirEquipe();
  const supabase = await createClient();
  const id = texto(dados, "id");
  const resultado = await apagarBloqueio(id, {
    async apagar(alvo) {
      if (!ehUuid(alvo)) return;
      const { error } = await supabase
        .from("blocks")
        .delete()
        .eq("id", alvo)
        .abortSignal(prazoDoBanco());
      if (error) throw error;
    },
  });
  revalidatePath("/admin/agenda", "layout");
  redirect(`/admin/agenda/bloqueios?aviso=${resultado}`);
}
