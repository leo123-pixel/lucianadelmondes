import type { Metadata } from "next";
import { Aviso } from "@/components/admin/aviso";
import { Topo } from "@/components/admin/topo";
import { ListaModelos } from "@/components/admin/vitrine/lista-modelos";
import { Button } from "@/components/ui/button";
import { exigirEquipe } from "@/lib/admin/equipe";
import { listarModelos, type ModeloNaLista } from "@/lib/admin/vitrine/leitura";

export const metadata: Metadata = { title: "Vitrine" };

/** `/admin/vitrine` (VL-01): os modelos da vitrine Beltone, ativos e ocultos. */
export default async function Vitrine() {
  const { papel } = await exigirEquipe();
  const admin = papel === "admin";

  let modelos: ModeloNaLista[] | null = null;
  try {
    modelos = await listarModelos();
  } catch (error) {
    console.error("vitrine: lista não carregou", error);
  }

  return (
    <div className="grid gap-7">
      <Topo titulo="Vitrine">
        {admin && (
          <Button href="/admin/vitrine/novo" className="min-h-[46px]! px-[19px]!">
            + Novo modelo
          </Button>
        )}
      </Topo>
      {modelos ? (
        <ListaModelos modelos={modelos} editavel={admin} />
      ) : (
        <Aviso erro>Não foi possível carregar. Tente de novo.</Aviso>
      )}
    </div>
  );
}
