import type { Metadata } from "next";
import { Aviso } from "@/components/admin/aviso";
import { ListaLeads } from "@/components/admin/leads/lista-leads";
import { Topo } from "@/components/admin/topo";
import { exigirEquipe } from "@/lib/admin/equipe";
import { contarNovosDaSemana, listarLeads } from "@/lib/admin/leads/leitura";
import { paginaDaUrl, type ParametrosDaUrl } from "@/lib/admin/url";

export const metadata: Metadata = { title: "Leads" };

/** `/admin/leads` (VL-04): quem pediu contato pelo site, do mais novo ao mais antigo. */
export default async function Leads({ searchParams }: { searchParams: Promise<ParametrosDaUrl> }) {
  await exigirEquipe();
  const pagina = paginaDaUrl(await searchParams);

  let lido: [
    Awaited<ReturnType<typeof listarLeads>>,
    Awaited<ReturnType<typeof contarNovosDaSemana>>,
  ];
  try {
    lido = await Promise.all([listarLeads(pagina), contarNovosDaSemana(new Date())]);
  } catch (error) {
    console.error("leads: lista não carregou", error);
    return (
      <div className="grid gap-7">
        <Topo titulo="Leads" />
        <Aviso erro>Não foi possível carregar. Tente de novo.</Aviso>
      </div>
    );
  }
  const [lista, novos] = lido;
  return (
    <div className="grid gap-7">
      <Topo titulo="Leads" />
      <ListaLeads lista={lista} novos={novos} />
    </div>
  );
}
