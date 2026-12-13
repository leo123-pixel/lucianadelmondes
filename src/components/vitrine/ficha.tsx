import type { CatalogModel } from "@/lib/catalog/models";

/** Marcador quando o campo está vazio: barra o lançamento no E14 (AD-024). */
export const FICHA_MARCADOR = "[conforme ficha Beltone]";

const ESTILOS: Record<string, string> = {
  receptor_no_canal: "Receptor no canal",
  intra_auricular: "Intra-auricular",
  retroauricular: "Retroauricular",
};

const CONEXOES: Record<string, string> = { bluetooth: "Bluetooth", streaming: "Streaming" };

const GRAUS: Record<string, string> = {
  leve: "leve",
  moderada: "moderada",
  severa: "severa",
  profunda: "profunda",
};

function lista(itens: string[]) {
  if (itens.length === 0) return FICHA_MARCADOR;
  const texto = itens.join(", ");
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

export type FichaProps = {
  modelo: Pick<CatalogModel, "styles" | "rechargeable" | "connectivity" | "hearingLossDegrees">;
  /** Nomes dos apps compatíveis (`model_apps`). */
  apps: string[];
};

/** As linhas da ficha, na ordem da captura do modelo (AP-03, AC 8). */
export function fichaLinhas({ modelo, apps }: FichaProps): [string, string][] {
  return [
    ["Estilos", lista(modelo.styles.map((s) => ESTILOS[s] ?? s))],
    // "Recarregável" quer dizer que a linha tem versão recarregável (seed, T33).
    ["Bateria", modelo.rechargeable ? "Recarregável" : "Pilha"],
    [
      "Conexão",
      lista(
        modelo.connectivity.filter((c) => Object.hasOwn(CONEXOES, c)).map((c) => CONEXOES[c] ?? c),
      ),
    ],
    ["Apps", lista(apps)],
    ["Grau de perda", lista(modelo.hearingLossDegrees.map((g) => GRAUS[g] ?? g))],
  ];
}

/** Ficha técnica do modelo: rótulo à esquerda, dado à direita, linhas finas entre eles. */
export function Ficha(props: FichaProps) {
  return (
    <dl className="m-0 border-t border-surface" data-ficha="">
      {fichaLinhas(props).map(([rotulo, valor]) => (
        <div
          key={rotulo}
          className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-1 border-b border-surface py-4"
        >
          <dt className="font-ui text-ui tracking-[0.2em] text-accent uppercase">{rotulo}</dt>
          <dd className="m-0 text-body text-right">{valor}</dd>
        </div>
      ))}
    </dl>
  );
}
