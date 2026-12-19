import type { Metadata } from "next";
import { connection } from "next/server";
import { FormDisponibilidade } from "@/components/admin/agenda/form-disponibilidade";
import { salvarDisponibilidadeAction } from "@/lib/admin/agenda/acoes";
import { formularioDasRegras, lerRegras } from "@/lib/admin/agenda/regras";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Disponibilidade" };

/**
 * `/admin/agenda/disponibilidade` (AL-03): as faixas de segunda a domingo e as regras de
 * antecedência, reagendamento e intervalo, com os valores gravados.
 */
export default async function Disponibilidade() {
  // As regras são lidas a cada requisição: nada desta página é pré-renderizado.
  await connection();
  const regras = await lerRegras(await createClient());
  return (
    <div className="flex flex-col gap-8">
      <h1 className="m-0 font-display text-[2.5rem] leading-tight font-normal uppercase">
        Disponibilidade
      </h1>
      <FormDisponibilidade
        inicial={{ status: "idle", form: formularioDasRegras(regras) }}
        acao={salvarDisponibilidadeAction}
      />
    </div>
  );
}
