import { randomUUID } from "node:crypto";
import type { Metadata } from "next";
import Link from "next/link";
import { Aviso } from "@/components/admin/aviso";
import { LINK } from "@/components/admin/estilos";
import { Topo } from "@/components/admin/topo";
import { FormModelo } from "@/components/admin/vitrine/form-modelo";
import { exigirAdminDaVitrine } from "@/lib/admin/vitrine/acesso";
import { salvarModeloAction } from "@/lib/admin/vitrine/acoes";
import { VITRINE } from "@/lib/admin/vitrine/enderecos";
import { type AppDaVitrine, listarApps } from "@/lib/admin/vitrine/leitura";
import { modeloVazio } from "@/lib/admin/vitrine/modelo";
import { estadoInicial } from "@/lib/admin/vitrine/salvar-modelo";

export const metadata: Metadata = { title: "Novo modelo" };

/** `/admin/vitrine/novo` (VL-02, AC 1). O `id` nasce aqui: o mesmo envio não cria dois. */
export default async function NovoModelo() {
  await exigirAdminDaVitrine();

  let apps: AppDaVitrine[] | null = null;
  try {
    apps = await listarApps();
  } catch (error) {
    console.error("vitrine: apps não carregaram", error);
  }

  return (
    <div className="grid max-w-[60rem] gap-7">
      <Topo titulo="Novo modelo">
        <Link href={VITRINE} className={LINK}>
          Voltar para a vitrine
        </Link>
      </Topo>
      {apps ? (
        <FormModelo
          acao={salvarModeloAction}
          inicial={estadoInicial(modeloVazio(randomUUID()))}
          versao=""
          apps={apps}
        />
      ) : (
        <Aviso erro>Não foi possível carregar. Tente de novo.</Aviso>
      )}
    </div>
  );
}
