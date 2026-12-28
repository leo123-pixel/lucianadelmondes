import Link from "next/link";
import { BOTAO_CLARO } from "./estilos";

/** "Anteriores" e "Próximos" de uma lista; cada um só aparece quando há a página. */
export function Paginas({ anterior, proxima }: { anterior?: string; proxima?: string }) {
  if (!anterior && !proxima) return null;
  return (
    <nav aria-label="Páginas" className="flex flex-wrap justify-between gap-3">
      {anterior ? (
        <Link href={anterior} className={BOTAO_CLARO}>
          Anteriores
        </Link>
      ) : (
        <span />
      )}
      {proxima && (
        <Link href={proxima} className={BOTAO_CLARO}>
          Próximos
        </Link>
      )}
    </nav>
  );
}
