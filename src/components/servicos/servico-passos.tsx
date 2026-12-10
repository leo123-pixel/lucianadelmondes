export type Passo = {
  numero: string;
  titulo: string;
  texto: string;
  /** Etiquetas sob o texto, como os exames da cabine. */
  itens?: string[];
};

/**
 * Etapas numeradas em algarismos romanos, ligadas por um fio ouro; a última com o
 * círculo cheio (captura servico-avaliacao-auditiva, "Passo a passo").
 */
export function ServicoPassos({ passos }: { passos: Passo[] }) {
  return (
    <ol className="m-0 flex list-none flex-col gap-10 p-0" data-passos="">
      {passos.map((passo, i) => {
        const ultimo = i === passos.length - 1;
        return (
          <li key={passo.numero} className="reveal relative flex gap-5 md:gap-6">
            {!ultimo && (
              <span
                aria-hidden="true"
                className="absolute top-11 -bottom-10 left-[1.3125rem] w-px bg-ouro/60"
              />
            )}
            <span
              aria-hidden="true"
              className={`relative flex size-11 shrink-0 items-center justify-center rounded-full border border-ouro font-display text-[0.875rem] ${
                ultimo ? "bg-ouro text-grafite" : "bg-grafite text-accent"
              }`}
            >
              {passo.numero}
            </span>
            <div className="flex min-w-0 flex-col gap-2">
              <h3 className="m-0 text-[1.625rem] leading-[1.2] md:text-[1.875rem]">
                {passo.titulo}
              </h3>
              <p className="m-0 text-body text-muted">{passo.texto}</p>
              {passo.itens && (
                <ul className="mt-3 mb-0 flex list-none flex-wrap gap-2.5 p-0">
                  {passo.itens.map((item) => (
                    <li
                      key={item}
                      className="rounded-pill border border-surface px-4 py-2 font-ui text-[0.875rem] tracking-[0.04em]"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
