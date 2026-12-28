import Image from "next/image";
import Link from "next/link";
import { enderecoDasFotos } from "@/lib/admin/vitrine/enderecos";
import type { FotoGravada } from "@/lib/admin/vitrine/leitura";
import { BotaoEnviar } from "../botao-enviar";
import { LINK, TEXTO } from "../estilos";
import { type AcaoDescricao, FormDescricao } from "./form-descricao";

type Props = {
  modelo: string;
  fotos: FotoGravada[];
  /** A foto que a pessoa pediu para remover, da URL: mostra a confirmação. */
  remover: string;
  /** "<id da foto>.<vez>" da última descrição salva: o formulário dela abre de novo. */
  salva: string;
  acaoDescricao: AcaoDescricao;
  acaoRemover: (dados: FormData) => Promise<void>;
};

/** As fotos em ordem, com "Salvar descrição" e "Remover" (VL-03, AC 1, 4 e 7 a 10). */
export function FotosDoModelo({ modelo, fotos, remover, salva, ...acoes }: Props) {
  if (fotos.length === 0) return <p className={TEXTO}>Nenhuma foto enviada.</p>;
  return (
    <ol className="m-0 grid list-none gap-6 p-0">
      {fotos.map((f, i) => {
        const nome = `Foto ${i + 1}`;
        return (
          <li
            key={f.id}
            aria-label={nome}
            className="grid min-w-0 items-start gap-5 border-b border-(--color-border) pb-6 sm:grid-cols-[180px_minmax(0,1fr)]"
          >
            <div className="relative aspect-4/3 w-full max-w-[180px] overflow-hidden rounded-[14px] border border-(--color-border) bg-(--painel-foto-beltone)">
              <Image
                src={f.endereco}
                alt={f.descricao}
                fill
                sizes="180px"
                className="object-contain p-2"
              />
            </div>
            <div className="grid min-w-0 gap-2">
              <FormDescricao
                key={`${f.descricao}${salva.startsWith(f.id) ? salva : ""}`}
                acao={acoes.acaoDescricao}
                modelo={modelo}
                foto={f.id}
                descricao={f.descricao}
              />
              {remover === f.id ? (
                <div role="group" aria-label={`Remover a ${nome.toLowerCase()}`}>
                  <p className={TEXTO}>Remover esta foto do modelo?</p>
                  <div className="mt-2 flex flex-wrap items-center gap-x-6 gap-y-2">
                    <form action={acoes.acaoRemover}>
                      <input type="hidden" name="modelo" value={modelo} />
                      <input type="hidden" name="foto" value={f.id} />
                      <BotaoEnviar>Remover foto</BotaoEnviar>
                    </form>
                    <Link href={enderecoDasFotos(modelo)} className={LINK}>
                      Voltar
                    </Link>
                  </div>
                </div>
              ) : (
                <Link
                  href={enderecoDasFotos(modelo, { remover: f.id })}
                  aria-label={`Remover a ${nome.toLowerCase()}`}
                  className={`${LINK} justify-self-start`}
                >
                  Remover
                </Link>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
