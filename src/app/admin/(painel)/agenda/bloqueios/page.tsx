import type { Metadata } from "next";
import { connection } from "next/server";
import { FormBloqueio } from "@/components/admin/agenda/form-bloqueio";
import { ListaBloqueios } from "@/components/admin/agenda/lista-bloqueios";
import { apagarBloqueioAction, salvarBloqueioAction } from "@/lib/admin/agenda/acoes";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Bloqueios" };

/**
 * `/admin/agenda/bloqueios` (AL-04): o formulário de novo bloqueio e a lista dos bloqueios que
 * ainda não terminaram, em ordem de início. Cada visita dá ao formulário um id novo, que
 * segura o envio duplo.
 */
export default async function Bloqueios() {
  await connection();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("blocks")
    .select("id, starts_at, ends_at, reason")
    .gt("ends_at", new Date().toISOString())
    .order("starts_at");
  if (error) throw error;
  const bloqueios = data.map((b) => ({
    id: b.id,
    startsAt: b.starts_at,
    endsAt: b.ends_at,
    reason: b.reason,
  }));

  return (
    <div className="flex flex-col gap-8">
      <h1 className="m-0 font-display text-[2.5rem] leading-tight font-normal uppercase">
        Bloqueios
      </h1>
      <div className="grid items-start gap-8 xl:grid-cols-2">
        <section
          aria-labelledby="novo-bloqueio"
          className="flex min-w-0 flex-col gap-4 rounded-[18px] border border-(--color-border) bg-(--color-surface-raised) p-5"
        >
          <h2
            id="novo-bloqueio"
            className="m-0 font-body text-[1.625rem] leading-tight font-normal"
          >
            Novo bloqueio
          </h2>
          <FormBloqueio id={crypto.randomUUID()} acao={salvarBloqueioAction} />
        </section>
        <div className="min-w-0">
          <ListaBloqueios bloqueios={bloqueios} acao={apagarBloqueioAction} />
        </div>
      </div>
    </div>
  );
}
