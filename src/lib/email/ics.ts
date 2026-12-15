/**
 * Arquivo iCalendar (RFC 5545) de um agendamento (NT-02). Um `VEVENT` com `UID` fixo por
 * agendamento: o reagendamento repete o `UID` com `SEQUENCE` maior, e o calendário troca
 * o evento em vez de criar outro. Horários em UTC.
 */

export type IcsInput = {
  id: string;
  startsAt: string | Date;
  endsAt: string | Date;
  typeName: string;
  /** Endereço da clínica (presencial) ou "Teleconsulta". */
  location: string;
  /** Número de reagendamentos: 0 na confirmação. */
  sequence: number;
  now: Date;
};

const CRLF = "\r\n";

function utc(instant: string | Date): string {
  return new Date(instant)
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}/, "");
}

/** Escape de valor de texto (RFC 5545, 3.3.11). */
function escapeText(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\r?\n/g, "\\n");
}

/** Dobra em 75 octetos (RFC 5545, 3.1), sem partir um caractere UTF-8. */
function fold(line: string): string {
  const encoder = new TextEncoder();
  const parts: string[] = [];
  let current = "";
  let size = 0;
  let limit = 75;
  for (const char of line) {
    const bytes = encoder.encode(char).length;
    if (size + bytes > limit) {
      parts.push(current);
      current = "";
      size = 0;
      limit = 74; // a linha de continuação começa com um espaço
    }
    current += char;
    size += bytes;
  }
  parts.push(current);
  return parts.join(`${CRLF} `);
}

export function buildIcs(input: IcsInput): string {
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Plenitude Centro Auditivo//Agendamento//PT-BR",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${input.id}@plenitudecentroauditivo.com.br`,
    `DTSTAMP:${utc(input.now)}`,
    `DTSTART:${utc(input.startsAt)}`,
    `DTEND:${utc(input.endsAt)}`,
    `SEQUENCE:${input.sequence}`,
    `SUMMARY:${escapeText(`${input.typeName} · Plenitude Centro Auditivo`)}`,
    `LOCATION:${escapeText(input.location)}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return lines.map(fold).join(CRLF) + CRLF;
}
