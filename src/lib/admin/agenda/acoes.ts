"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getServerEnv } from "@/env";
import { exigirEquipe } from "@/lib/admin/equipe";
import { createMailer } from "@/lib/email/mailer";
import { notifyCancelledByClinic } from "@/lib/notifications/notify";
import { emailSettings } from "@/lib/notifications/settings";
import { createClient } from "@/lib/supabase/server";
import { lerAgendamento, prazoDoBanco } from "./leitura";
import { mudarStatus } from "./mudar-status";
import { enderecoDaAgenda, lerFiltros } from "./periodo";

const texto = (dados: FormData, nome: string) => {
  const valor = dados.get(nome);
  return typeof valor === "string" ? valor : "";
};

const RECUSADA_PELO_BANCO = "23514"; // check_violation do trigger de status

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
