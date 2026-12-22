import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { Aviso } from "@/components/admin/aviso";
import { LINK } from "@/components/admin/estilos";
import { Topo } from "@/components/admin/topo";
import { FormModelo } from "@/components/admin/vitrine/form-modelo";
import { exigirAdminDaVitrine } from "@/lib/admin/vitrine/acesso";
import { salvarModeloAction } from "@/lib/admin/vitrine/acoes";
import { VITRINE } from "@/lib/admin/vitrine/enderecos";
import { lerModeloGravado, listarApps } from "@/lib/admin/vitrine/leitura";
import { estadoInicial } from "@/lib/admin/vitrine/salvar-modelo";

export const metadata: Metadata = { title: "Editar modelo" };

function Pagina({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <div className="grid max-w-[60rem] gap-7">
      <Topo titulo={titulo}>
        <Link href={VITRINE} className={LINK}>
          Voltar para a vitrine
        </Link>
      </Topo>
      {children}
    </div>
  );
}

/** `/admin/vitrine/[id]`: a edição de um modelo (VL-02, VL-03). */
export default async function EditarModelo({ params }: { params: Promise<{ id: string }> }) {
  await exigirAdminDaVitrine();
  const { id } = await params;

  let lido: [Awaited<ReturnType<typeof lerModeloGravado>>, Awaited<ReturnType<typeof listarApps>>];
  try {
    lido = await Promise.all([lerModeloGravado(id), listarApps()]);
  } catch (error) {
    console.error("vitrine: modelo não carregou", error);
    return (
      <Pagina titulo="Editar modelo">
        <Aviso erro>Não foi possível carregar. Tente de novo.</Aviso>
      </Pagina>
    );
  }
  const [modelo, apps] = lido;
  if (!modelo)
    return (
      <Pagina titulo="Editar modelo">
        <Aviso erro>Modelo não encontrado.</Aviso>
      </Pagina>
    );

  return (
    <Pagina titulo={modelo.valores.nome}>
      <FormModelo
        key={modelo.versao}
        acao={salvarModeloAction}
        inicial={estadoInicial(modelo.valores)}
        versao={modelo.versao}
        apps={apps}
      />
    </Pagina>
  );
}
