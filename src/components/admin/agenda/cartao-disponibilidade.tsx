import Link from "next/link";
import { type Regras, resumo } from "@/lib/admin/agenda/disponibilidade";
import { FOCO } from "../estilos";

/**
 * O cartão "Disponibilidade" do menu na captura 12 (AL-03, AC 1), em 18 px (AD-044). Com o
 * banco fora (`regras` nula) ficam o título e "Editar regras".
 */
export function CartaoDisponibilidade({ regras }: { regras: Regras | null }) {
  return (
    <div
      data-disponibilidade=""
      className="rounded-[14px] bg-(--color-surface-raised) px-[18px] pt-[18px] pb-2 font-ui text-[1.125rem] leading-snug text-cinza-nevoa"
    >
      <p className="m-0 mb-2 text-ui leading-normal text-accent uppercase">Disponibilidade</p>
      {regras && (
        <ul className="m-0 grid list-none gap-1 p-0">
          {/* Chave pela posição: dois grupos de dias podem ter o mesmo "Intervalo". */}
          {resumo(regras).map((linha, i) => (
            <li key={i}>{linha}</li>
          ))}
        </ul>
      )}
      <Link
        href="/admin/agenda/disponibilidade"
        className={`mt-1 inline-flex min-h-11 items-center gap-2 text-accent no-underline hover:underline ${FOCO}`}
      >
        Editar regras <span aria-hidden="true">→</span>
      </Link>
    </div>
  );
}
