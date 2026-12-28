import type { ErroDeCampo } from "@/lib/admin/vitrine/termos";

/** A mensagem de um campo e, com termo proibido, o texto digitado com o termo destacado. */
export function TermoDestacado({ erro }: { erro: ErroDeCampo }) {
  return (
    <>
      {erro.mensagem}
      {erro.trechos && (
        <span className="mt-1 block break-words whitespace-pre-line text-(--color-text)">
          {erro.trechos.map((t, i) =>
            t.proibido ? (
              <mark key={i} className="bg-ouro-luz px-1 font-medium text-grafite underline">
                {t.texto}
              </mark>
            ) : (
              t.texto
            ),
          )}
        </span>
      )}
    </>
  );
}
