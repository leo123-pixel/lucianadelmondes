import type { Metadata } from "next";
import Link from "next/link";
import { Aviso } from "@/components/admin/agenda/aviso";
import { LINK, TITULO } from "@/components/admin/agenda/estilos";
import { FormDisponibilidade } from "@/components/admin/agenda/form-disponibilidade";
import { salvarDisponibilidadeAction } from "@/lib/admin/agenda/acoes";
import {
  avisoForaDoHorario,
  estadoInicial,
  MENSAGENS_DISPONIBILIDADE,
  type Regras,
} from "@/lib/admin/agenda/disponibilidade";
import { futurosForaDoHorario, lerRegras } from "@/lib/admin/agenda/leitura";
import { parametro, type ParametrosDaUrl } from "@/lib/admin/agenda/periodo";
import { exigirEquipe } from "@/lib/admin/equipe";

export const metadata: Metadata = { title: "Disponibilidade" };

/** `/admin/agenda/disponibilidade` (AL-03): os horários por dia e as regras do site. */
export default async function Disponibilidade({
  searchParams,
}: {
  searchParams: Promise<ParametrosDaUrl>;
}) {
  await exigirEquipe();
  const salva = parametro(await searchParams, "salva");

  let regras: Regras | null = null;
  let fora = 0;
  try {
    [regras, fora] = await Promise.all([
      lerRegras(),
      salva ? futurosForaDoHorario(new Date()).then((lista) => lista.length) : 0,
    ]);
  } catch (error) {
    console.error("agenda: disponibilidade não carregou", error);
  }

  return (
    <div className="grid gap-6 lg:-mt-4">
      <div>
        <Link href="/admin/agenda" className={LINK}>
          Voltar para a Agenda
        </Link>
        <h1 className={TITULO}>Disponibilidade</h1>
      </div>
      {salva && <Aviso>{MENSAGENS_DISPONIBILIDADE.salva}</Aviso>}
      {fora > 0 && (
        <Aviso>
          {avisoForaDoHorario(fora)}{" "}
          <Link href="/admin/agenda?fora=1" className={LINK}>
            Ver na lista
          </Link>
        </Aviso>
      )}
      {regras ? (
        <FormDisponibilidade
          key={salva}
          acao={salvarDisponibilidadeAction}
          inicial={estadoInicial(regras)}
        />
      ) : (
        <Aviso erro>Não foi possível carregar a disponibilidade. Tente de novo.</Aviso>
      )}
    </div>
  );
}
