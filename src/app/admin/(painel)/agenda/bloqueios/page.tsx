import { randomUUID } from "node:crypto";
import type { Metadata } from "next";
import Link from "next/link";
import { Aviso } from "@/components/admin/agenda/aviso";
import { LINK, TITULO } from "@/components/admin/agenda/estilos";
import { FormBloqueio } from "@/components/admin/agenda/form-bloqueio";
import { ListaBloqueios, MarcadosNoPeriodo } from "@/components/admin/agenda/lista-bloqueios";
import { apagarBloqueioAction, salvarBloqueioAction } from "@/lib/admin/agenda/acoes";
import { type Bloqueio, bloqueioEmBranco, MENSAGENS_BLOQUEIO } from "@/lib/admin/agenda/bloqueios";
import {
  type Agendamento,
  agendamentosNoPeriodo,
  lerBloqueioGravado,
  listarBloqueios,
} from "@/lib/admin/agenda/leitura";
import { parametro, type ParametrosDaUrl } from "@/lib/admin/agenda/periodo";
import { exigirEquipe } from "@/lib/admin/equipe";

export const metadata: Metadata = { title: "Bloqueios" };

/** `/admin/agenda/bloqueios` (AL-04): novo bloqueio e os que ainda não terminaram. */
export default async function Bloqueios({
  searchParams,
}: {
  searchParams: Promise<ParametrosDaUrl>;
}) {
  await exigirEquipe();
  const params = await searchParams;
  const idSalvo = parametro(params, "salvo");
  const aviso = parametro(params, "aviso");

  let bloqueios: Bloqueio[] | null = null;
  let salvo: Bloqueio | null = null;
  let marcados: Agendamento[] = [];
  try {
    [bloqueios, salvo] = await Promise.all([
      listarBloqueios(new Date()),
      idSalvo ? lerBloqueioGravado(idSalvo) : null,
    ]);
    if (salvo) marcados = await agendamentosNoPeriodo(salvo);
  } catch (error) {
    console.error("agenda: bloqueios não carregaram", error);
  }

  return (
    <div className="grid gap-6 lg:-mt-4">
      <div>
        <Link href="/admin/agenda" className={LINK}>
          Voltar para a Agenda
        </Link>
        <h1 className={TITULO}>Bloquear horário</h1>
      </div>
      {salvo && <Aviso>{MENSAGENS_BLOQUEIO.salvo}</Aviso>}
      {aviso === "apagado" && <Aviso>{MENSAGENS_BLOQUEIO.apagado}</Aviso>}
      {aviso === "falha" && <Aviso erro>{MENSAGENS_BLOQUEIO.falha}</Aviso>}
      <MarcadosNoPeriodo agendamentos={marcados} />
      <div className="grid items-start gap-8 xl:grid-cols-2">
        <FormBloqueio
          key={idSalvo}
          acao={salvarBloqueioAction}
          inicial={bloqueioEmBranco(randomUUID())}
        />
        {bloqueios ? (
          <ListaBloqueios
            bloqueios={bloqueios}
            apagar={parametro(params, "apagar")}
            acaoApagar={apagarBloqueioAction}
          />
        ) : (
          <Aviso erro>Não foi possível carregar os bloqueios. Tente de novo.</Aviso>
        )}
      </div>
    </div>
  );
}
