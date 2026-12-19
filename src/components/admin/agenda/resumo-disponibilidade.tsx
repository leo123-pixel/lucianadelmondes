import Link from "next/link";
import { useId } from "react";
import { DIAS } from "@/lib/admin/agenda/disponibilidade";
import type { RegrasGravadas } from "@/lib/admin/agenda/regras";

const CURTO: Record<number, string> = {
  1: "seg",
  2: "ter",
  3: "qua",
  4: "qui",
  5: "sex",
  6: "sáb",
  0: "dom",
};

const maiuscula = (texto: string) => texto.charAt(0).toUpperCase() + texto.slice(1);

/**
 * As linhas do cartão, como na captura 12: cada sequência de dias com as mesmas faixas
 * ("Seg a sex · 08:00 às 18:00"), o intervalo entre as faixas ("Intervalo 12:00 às 13:30"),
 * a antecedência e o prazo de reagendamento. Dia sem faixa fica de fora (fechado).
 */
export function resumirRegras(regras: RegrasGravadas): string[] {
  const chave = (weekday: number) =>
    regras.faixas
      .filter((f) => f.weekday === weekday)
      .sort((a, b) => a.start_time.localeCompare(b.start_time));

  const grupos: { dias: number[]; faixas: ReturnType<typeof chave> }[] = [];
  for (const { weekday } of DIAS) {
    const faixas = chave(weekday);
    const ultimo = grupos[grupos.length - 1];
    const mesmo =
      ultimo &&
      ultimo.faixas.length > 0 &&
      JSON.stringify(ultimo.faixas.map((f) => [f.start_time, f.end_time])) ===
        JSON.stringify(faixas.map((f) => [f.start_time, f.end_time]));
    if (mesmo) ultimo.dias.push(weekday);
    else grupos.push({ dias: [weekday], faixas });
  }

  const linhas: string[] = [];
  for (const { dias, faixas } of grupos) {
    if (faixas.length === 0) continue;
    const primeiro = CURTO[dias[0]];
    const rotulo =
      dias.length === 1
        ? maiuscula(primeiro)
        : `${maiuscula(primeiro)} ${dias.length === 2 ? "e" : "a"} ${CURTO[dias[dias.length - 1]]}`;
    linhas.push(`${rotulo} · ${faixas[0].start_time} às ${faixas[faixas.length - 1].end_time}`);
    for (let i = 1; i < faixas.length; i++) {
      linhas.push(`Intervalo ${faixas[i - 1].end_time} às ${faixas[i].start_time}`);
    }
  }
  if (linhas.length === 0) linhas.push("Sem horários de atendimento.");
  linhas.push(`Antecedência mínima ${regras.antecedencia} h`);
  linhas.push(`Reagendar até ${regras.reagendar} h antes`);
  return linhas;
}

/** A faixa ("08:00 às 18:00") e as horas ("12 h", "24 h antes") não se partem no cartão estreito. */
function semQuebrar(linha: string) {
  const trecho = linha.match(/\d{2}:\d{2} às \d{2}:\d{2}|\d+ h( antes)?/);
  if (!trecho || trecho.index === undefined) return linha;
  const fim = trecho.index + trecho[0].length;
  return (
    <>
      {linha.slice(0, trecho.index)}
      <span className="whitespace-nowrap">{trecho[0]}</span>
      {linha.slice(fim)}
    </>
  );
}

/**
 * Cartão "Disponibilidade" da captura 12 (AL-03 AC 1): o resumo das regras gravadas e
 * "Editar regras". Fica numa superfície escura (o menu lateral ou o topo da Agenda).
 */
export function ResumoDisponibilidade({
  regras,
  className,
}: {
  regras: RegrasGravadas;
  className?: string;
}) {
  const titulo = useId();
  return (
    <section
      aria-labelledby={titulo}
      data-surface="dark"
      data-resumo-disponibilidade=""
      className={`rounded-[14px] bg-(--color-surface-raised) px-3.5 pt-5 pb-3 ${className ?? ""}`}
    >
      <h2
        id={titulo}
        className="m-0 font-ui text-[1.125rem] font-normal tracking-[0.08em] text-accent uppercase"
      >
        Disponibilidade
      </h2>
      <ul className="m-0 mt-3 grid list-none gap-1 p-0 font-ui text-[1.125rem] leading-snug text-cinza-nevoa">
        {resumirRegras(regras).map((linha) => (
          <li key={linha}>{semQuebrar(linha)}</li>
        ))}
      </ul>
      <Link
        href="/admin/agenda/disponibilidade"
        className="mt-2 inline-flex min-h-11 items-center gap-2 font-ui text-[1.125rem] text-accent no-underline hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-accent-text)"
      >
        Editar regras <span aria-hidden="true">→</span>
      </Link>
    </section>
  );
}
