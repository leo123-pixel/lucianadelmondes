import { formatDayChip, formatTime, localDate } from "@/lib/booking/timezone";
import type { Filtros, StatusAgendamento } from "./periodo";

/** Uma linha da lista e o atendimento do painel, já com os nomes lidos do banco. */
export type Atendimento = {
  id: string;
  startsAt: string;
  nome: string;
  whatsapp: string;
  tipo: string;
  modalidade: "presencial" | "teleconsulta";
  status: StatusAgendamento;
  modelo: string | null;
  origem: string | null;
};

export const ROTULOS_MODALIDADE = {
  presencial: "Presencial",
  teleconsulta: "Teleconsulta",
} as const;

/** "Ter 14/10" e "10:00", no relógio de Campo Grande, como na captura 12. */
export function quando(inicio: string): { dia: string; hora: string } {
  const data = localDate(new Date(inicio));
  const semana = formatDayChip(data).weekday.toLowerCase();
  const [, mes, dia] = data.split("-");
  return {
    dia: `${semana.charAt(0).toUpperCase()}${semana.slice(1)} ${dia}/${mes}`,
    hora: formatTime(inicio),
  };
}

/**
 * O endereço da Agenda com os filtros (AL-01): os valores padrão ficam fora, para o
 * endereço da lista inicial ser só `/admin/agenda`.
 */
export function urlDaAgenda(filtros: Filtros, extra: Partial<Filtros> = {}): string {
  const f = { ...filtros, ...extra };
  const busca = new URLSearchParams();
  if (f.periodo !== "futuros") busca.set("periodo", f.periodo);
  if (f.status) busca.set("status", f.status);
  if (f.pagina > 1) busca.set("pagina", String(f.pagina));
  if (f.id) busca.set("id", f.id);
  const texto = busca.toString();
  return texto ? `/admin/agenda?${texto}` : "/admin/agenda";
}
