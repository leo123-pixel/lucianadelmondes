import "server-only";
import { Resend } from "resend";
import type { ServerEnv } from "@/env";

export type MailAttachment = {
  filename: string;
  /** Conteúdo em base64. */
  content: string;
  contentType: string;
};

export type Mail = {
  to: string;
  subject: string;
  html: string;
  text: string;
  replyTo: string;
  attachments?: MailAttachment[];
};

export type SendResult = { ok: true; id: string } | { ok: false; reason: string };

export type Mailer = { send(mail: Mail): Promise<SendResult> };

export type MailerEnv = Pick<ServerEnv, "RESEND_API_KEY" | "EMAIL_FROM" | "MAILPIT_URL">;

/** "Nome <email>" ou só "email". */
function parseAddress(value: string): { Email: string; Name: string } {
  const match = /^\s*(.*?)\s*<([^>]+)>\s*$/.exec(value);
  return match ? { Name: match[1], Email: match[2].trim() } : { Name: "", Email: value.trim() };
}

function reasonOf(error: unknown): string {
  return error instanceof Error ? error.name || "error" : "error";
}

/**
 * Envio dos e-mails (NT-01). Com `RESEND_API_KEY` e `EMAIL_FROM`, pela API da Resend;
 * senão, com `MAILPIT_URL` e `EMAIL_FROM`, pela API de envio do Mailpit local; sem nenhum,
 * `not_configured`. Nunca lança: recusa, resposta não 2xx e exceção viram `{ ok: false }`.
 */
export function createMailer(env: MailerEnv, fetchImpl?: typeof fetch): Mailer {
  const from = env.EMAIL_FROM;

  if (env.RESEND_API_KEY && from) {
    const resend = new Resend(env.RESEND_API_KEY);
    return {
      async send(mail) {
        try {
          const { data, error } = await resend.emails.send({
            from,
            to: mail.to,
            subject: mail.subject,
            html: mail.html,
            text: mail.text,
            replyTo: mail.replyTo,
            attachments: mail.attachments?.map((item) => ({
              filename: item.filename,
              content: item.content,
              contentType: item.contentType,
            })),
          });
          if (error || !data) return { ok: false, reason: error?.name ?? "resend_error" };
          return { ok: true, id: data.id };
        } catch (error) {
          return { ok: false, reason: reasonOf(error) };
        }
      },
    };
  }

  if (env.MAILPIT_URL && from) {
    const url = `${env.MAILPIT_URL.replace(/\/+$/, "")}/api/v1/send`;
    return {
      async send(mail) {
        try {
          const response = await (fetchImpl ?? fetch)(url, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              From: parseAddress(from),
              To: [{ Email: mail.to }],
              ReplyTo: [{ Email: mail.replyTo }],
              Subject: mail.subject,
              Text: mail.text,
              HTML: mail.html,
              Attachments: (mail.attachments ?? []).map((item) => ({
                Filename: item.filename,
                Content: item.content,
                ContentType: item.contentType,
              })),
            }),
          });
          if (!response.ok) return { ok: false, reason: `mailpit_${response.status}` };
          const body = (await response.json()) as { ID?: string };
          return { ok: true, id: body.ID ?? "" };
        } catch (error) {
          return { ok: false, reason: reasonOf(error) };
        }
      },
    };
  }

  return { send: async () => ({ ok: false, reason: "not_configured" }) };
}
