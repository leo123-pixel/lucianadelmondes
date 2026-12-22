import Image from "next/image";
import Link from "next/link";
import type { ModeloNaLista } from "@/lib/admin/vitrine/leitura";
import { CartaoTabela, Celula, Linha, Selo } from "../cartao-tabela";
import { LINK, TEXTO } from "../estilos";

const QUADRO = "relative size-11 shrink-0 overflow-hidden rounded-[10px]";

function Miniatura({ foto }: { foto: string | null }) {
  if (!foto)
    return (
      <span data-sem-foto="" className={`${QUADRO} border border-dashed border-bronze`}>
        <span className="sr-only">Sem foto</span>
      </span>
    );
  // O nome do modelo vem ao lado: a miniatura é decorativa.
  return (
    <span className={`${QUADRO} border border-(--color-border) bg-(--painel-foto-beltone)`}>
      <Image src={foto} alt="" fill sizes="44px" className="object-contain p-0.5" />
    </span>
  );
}

/** O cartão "Modelos na vitrine" (VL-01, AC 2, 3, 5 e 6). `editavel`: só o admin edita. */
export function ListaModelos({
  modelos,
  editavel,
}: {
  modelos: ModeloNaLista[];
  editavel: boolean;
}) {
  return (
    <CartaoTabela
      id="modelos"
      titulo="Modelos na vitrine"
      nota={
        <p className={`${TEXTO} max-w-[37rem]`}>
          Sem campo de preço. Termos como &quot;grátis&quot;, &quot;promoção&quot; e &quot;R$&quot;
          são bloqueados ao salvar.
        </p>
      }
      vazio={modelos.length === 0 ? "Nenhum modelo cadastrado." : null}
      colunas={[
        { nome: "Modelo", largura: "34%" },
        { nome: "Rótulo", largura: "24%" },
        { nome: "Status", largura: "14%" },
        { nome: "Home", largura: "17%" },
        ...(editavel ? [{ nome: "Ações", largura: "11%", oculto: true }] : []),
      ]}
    >
      {modelos.map((m) => (
        <Linha key={m.id}>
          <Celula>
            <span className="flex items-center gap-3">
              <Miniatura foto={m.foto} />
              <span className="min-w-0 break-words">{m.nome}</span>
            </span>
          </Celula>
          <Celula rotulo="Rótulo" className={m.rotulo ? undefined : "max-lg:hidden"}>
            {m.rotulo}
          </Celula>
          <Celula rotulo="Status">
            <Selo tom={m.ativo ? "forte" : "neutro"}>{m.ativo ? "Ativo" : "Oculto"}</Selo>
          </Celula>
          <Celula rotulo="Home" className={m.destaque ? undefined : "max-lg:hidden"}>
            {m.destaque && <Selo tom="destaque">Destaque</Selo>}
          </Celula>
          {editavel && (
            <Celula>
              <Link
                href={`/admin/vitrine/${m.id}`}
                aria-label={`Editar ${m.nome}`}
                className={LINK}
              >
                Editar
              </Link>
            </Celula>
          )}
        </Linha>
      ))}
    </CartaoTabela>
  );
}
