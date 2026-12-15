import { describe, expect, it } from "vitest";
import { SITE } from "@/content/site";
import type { Modality } from "@/lib/booking/book";
import { findForbiddenTerms } from "@/lib/compliance/forbidden-terms";
import {
  cancelamentoEmail,
  confirmacaoEmail,
  type EmailPronto,
  lembreteEmail,
  reagendamentoEmail,
} from "./paciente";
import { visibleText } from "./test-utils";

const MODALIDADES: Modality[] = ["presencial", "teleconsulta"];

const BASE = {
  name: "Maria da Silva",
  typeName: "Avaliação auditiva",
  startsAt: "2026-12-15T14:00:00.000Z",
  siteUrl: "https://plenitudecentroauditivo.com.br",
  rescheduleToken: "tok-r",
  cancelToken: "tok-c",
  deadlineHours: 24,
};

/** Cada e-mail, nas duas modalidades quando a modalidade muda o conteúdo. */
async function todosOsEmails(): Promise<Array<[string, EmailPronto]>> {
  const emails: Array<[string, EmailPronto]> = [];
  for (const modality of MODALIDADES) {
    emails.push([`confirmação ${modality}`, await confirmacaoEmail({ ...BASE, modality }, SITE)]);
    emails.push([
      `reagendamento ${modality}`,
      await reagendamentoEmail(
        { ...BASE, modality, previousStartsAt: "2026-12-14T13:00:00.000Z" },
        SITE,
      ),
    ]);
    emails.push([`cancelamento ${modality}`, await cancelamentoEmail({ ...BASE, modality }, SITE)]);
    emails.push([`lembrete ${modality}`, await lembreteEmail({ ...BASE, modality }, SITE)]);
  }
  return emails;
}

describe("email compliance", () => {
  it("no e-mail has a forbidden term or Dra", async () => {
    const emails = await todosOsEmails();
    expect(emails.map(([nome]) => nome).sort()).toEqual(
      [
        "confirmação presencial",
        "confirmação teleconsulta",
        "reagendamento presencial",
        "reagendamento teleconsulta",
        "cancelamento presencial",
        "cancelamento teleconsulta",
        "lembrete presencial",
        "lembrete teleconsulta",
      ].sort(),
    );
    for (const [nome, email] of emails) {
      for (const [parte, conteudo] of [
        ["assunto", email.subject],
        ["html", email.html],
        ["html visível", visibleText(email.html)],
        ["texto", email.text],
      ] as const) {
        expect(findForbiddenTerms(conteudo), `${nome}, ${parte}`).toEqual([]);
        expect(conteudo, `${nome}, ${parte}`).not.toMatch(/\bDra\b/i);
      }
    }
  });
});
