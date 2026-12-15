import { describe, expect, it } from "vitest";
import { findForbiddenTerms } from "@/lib/compliance/forbidden-terms";
import { todosOsEmails } from "./test-emails";
import { visibleText } from "./test-utils";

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
        "aviso de agendamento presencial",
        "aviso de agendamento teleconsulta",
        "aviso de reagendamento",
        "aviso de cancelamento",
        "aviso de lead",
        "aviso de lead sem modelo",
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
