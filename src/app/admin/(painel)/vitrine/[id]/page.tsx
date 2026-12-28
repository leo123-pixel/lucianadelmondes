import { randomUUID } from "node:crypto";
import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { Aviso } from "@/components/admin/aviso";
import { LINK } from "@/components/admin/estilos";
import { Topo } from "@/components/admin/topo";
import { FormFoto } from "@/components/admin/vitrine/form-foto";
import { FormModelo } from "@/components/admin/vitrine/form-modelo";
import { FotosDoModelo } from "@/components/admin/vitrine/fotos-do-modelo";
import { MostrarNoSite } from "@/components/admin/vitrine/mostrar-no-site";
import { parametro, type ParametrosDaUrl } from "@/lib/admin/url";
import { exigirAdminDaVitrine } from "@/lib/admin/vitrine/acesso";
import {
  enviarFotoAction,
  mostrarAction,
  ocultarAction,
  removerFotoAction,
  salvarDescricaoAction,
  salvarModeloAction,
} from "@/lib/admin/vitrine/acoes";
import { AVISOS_DAS_FOTOS, AVISOS_DO_MODELO, VITRINE } from "@/lib/admin/vitrine/enderecos";
import { estadoDaFoto } from "@/lib/admin/vitrine/fotos";
import { lerModeloGravado, listarApps } from "@/lib/admin/vitrine/leitura";
import { estadoInicial } from "@/lib/admin/vitrine/salvar-modelo";

export const metadata: Metadata = { title: "Editar modelo" };

/** O aviso de um código da URL; um código desconhecido não mostra nada. */
const avisoDe = (avisos: typeof AVISOS_DO_MODELO, codigo: string) =>
  Object.hasOwn(avisos, codigo) ? avisos[codigo] : null;

function Pagina({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <div data-edicao="" className="grid max-w-[60rem] gap-7">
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
export default async function EditarModelo({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<ParametrosDaUrl>;
}) {
  await exigirAdminDaVitrine();
  const { id } = await params;
  const busca = await searchParams;
  const aviso = avisoDe(AVISOS_DO_MODELO, parametro(busca, "aviso"));
  const avisoFotos = avisoDe(AVISOS_DAS_FOTOS, parametro(busca, "fotos"));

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
      {aviso && <Aviso erro={aviso.erro}>{aviso.texto}</Aviso>}
      <MostrarNoSite
        id={id}
        ativo={modelo.ativo}
        acao={modelo.ativo ? ocultarAction : mostrarAction}
      />
      <section
        id="fotos"
        aria-labelledby="fotos-do-modelo"
        className="grid min-w-0 scroll-mt-20 gap-6 rounded-card border border-(--color-border) bg-(--color-surface-raised) p-5 lg:p-6"
      >
        <h2 id="fotos-do-modelo" className="m-0 text-[1.5rem] leading-tight">
          Fotos do modelo
        </h2>
        {avisoFotos && <Aviso erro={avisoFotos.erro}>{avisoFotos.texto}</Aviso>}
        <FotosDoModelo
          modelo={id}
          fotos={modelo.fotos}
          remover={parametro(busca, "remover")}
          salva={parametro(busca, "salva")}
          acaoDescricao={salvarDescricaoAction}
          acaoRemover={removerFotoAction}
        />
        <FormFoto
          // Depois de cada foto gravada, um formulário novo, com outro `id`.
          key={modelo.fotos.map((f) => f.id).join()}
          acao={enviarFotoAction}
          modelo={id}
          inicial={estadoDaFoto(randomUUID())}
        />
      </section>
      <FormModelo
        vez={parametro(busca, "vez")}
        acao={salvarModeloAction}
        inicial={estadoInicial(modelo.valores, modelo.versao)}
        apps={apps}
      />
    </Pagina>
  );
}
