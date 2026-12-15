// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const { createMailer } = await import("./mailer");

const FROM = "Plenitude Centro Auditivo <nao-responda@plenitudecentroauditivo.com.br>";

const MAIL = {
  to: "maria@teste.local",
  subject: "Agendamento confirmado: Avaliação auditiva",
  html: "<p>Olá, Maria.</p>",
  text: "Olá, Maria.",
  replyTo: "contato@plenitudecentroauditivo.com.br",
  attachments: [
    { filename: "agendamento.ics", content: "QkVHSU46VkNBTEVOREFS", contentType: "text/calendar" },
  ],
};

const fetchMock = vi.fn<typeof fetch>();

function json(status: number, body: unknown) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function sentBody(call = 0) {
  return JSON.parse(String(fetchMock.mock.calls[call][1]?.body)) as Record<string, unknown>;
}

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
  vi.stubEnv("RESEND_BASE_URL", "");
  vi.stubEnv("RESEND_API_KEY", "");
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("email mailer", () => {
  it("sends through the Resend API when the key and the sender are set", async () => {
    fetchMock.mockResolvedValue(json(200, { id: "re-1" }));
    const mailer = createMailer({
      RESEND_API_KEY: "re_teste",
      EMAIL_FROM: FROM,
      MAILPIT_URL: "http://127.0.0.1:54324",
    });

    await expect(mailer.send(MAIL)).resolves.toEqual({ ok: true, id: "re-1" });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("https://api.resend.com/emails");
    expect(init?.method).toBe("POST");
    expect(new Headers(init?.headers).get("Authorization")).toBe("Bearer re_teste");
    expect(sentBody()).toMatchObject({
      from: FROM,
      to: "maria@teste.local",
      subject: MAIL.subject,
      html: MAIL.html,
      text: MAIL.text,
      reply_to: MAIL.replyTo,
      attachments: [
        {
          filename: "agendamento.ics",
          content: "QkVHSU46VkNBTEVOREFS",
          content_type: "text/calendar",
        },
      ],
    });
  });

  it("sends to the Mailpit send API without the Resend key", async () => {
    fetchMock.mockResolvedValue(json(200, { ID: "mp-1" }));
    const mailer = createMailer({ EMAIL_FROM: FROM, MAILPIT_URL: "http://127.0.0.1:54324" });

    await expect(mailer.send(MAIL)).resolves.toEqual({ ok: true, id: "mp-1" });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("http://127.0.0.1:54324/api/v1/send");
    expect(init?.method).toBe("POST");
    expect(sentBody()).toEqual({
      From: {
        Name: "Plenitude Centro Auditivo",
        Email: "nao-responda@plenitudecentroauditivo.com.br",
      },
      To: [{ Email: "maria@teste.local" }],
      ReplyTo: [{ Email: MAIL.replyTo }],
      Subject: MAIL.subject,
      Text: MAIL.text,
      HTML: MAIL.html,
      Attachments: [
        {
          Filename: "agendamento.ics",
          Content: "QkVHSU46VkNBTEVOREFS",
          ContentType: "text/calendar",
        },
      ],
    });
  });

  it("sends from EMAIL_FROM in both outputs", async () => {
    fetchMock.mockImplementation(async () => json(200, { id: "x", ID: "x" }));
    const other = "Clínica Teste <envio@outro.test>";

    await createMailer({ RESEND_API_KEY: "re_teste", EMAIL_FROM: other }).send(MAIL);
    await createMailer({ EMAIL_FROM: other, MAILPIT_URL: "http://mailpit.test/" }).send(MAIL);

    expect(sentBody(0).from).toBe(other);
    expect(sentBody(0).reply_to).toBe(MAIL.replyTo);
    expect(fetchMock.mock.calls[1][0]).toBe("http://mailpit.test/api/v1/send");
    expect(sentBody(1).From).toEqual({ Name: "Clínica Teste", Email: "envio@outro.test" });
    expect(sentBody(1).ReplyTo).toEqual([{ Email: MAIL.replyTo }]);
  });

  it("returns a failure without throwing when the provider fails or is missing", async () => {
    const resend = createMailer({ RESEND_API_KEY: "re_teste", EMAIL_FROM: FROM });
    const mailpit = createMailer({ EMAIL_FROM: FROM, MAILPIT_URL: "http://127.0.0.1:54324" });

    // Recusa do provedor.
    fetchMock.mockResolvedValueOnce(
      json(422, { name: "validation_error", message: "Invalid `to` field", statusCode: 422 }),
    );
    await expect(resend.send(MAIL)).resolves.toEqual({ ok: false, reason: "validation_error" });
    fetchMock.mockResolvedValueOnce(json(500, { Error: "falha" }));
    await expect(mailpit.send(MAIL)).resolves.toEqual({ ok: false, reason: "mailpit_500" });

    // Exceção de rede.
    fetchMock.mockRejectedValue(new TypeError("fetch failed"));
    await expect(resend.send(MAIL)).resolves.toMatchObject({ ok: false });
    await expect(mailpit.send(MAIL)).resolves.toMatchObject({ ok: false });

    // Nenhum provedor: nem Resend nem Mailpit, ou sem remetente.
    fetchMock.mockClear();
    for (const env of [
      {},
      { EMAIL_FROM: FROM },
      { RESEND_API_KEY: "re_teste" },
      { MAILPIT_URL: "http://127.0.0.1:54324" },
    ]) {
      await expect(createMailer(env).send(MAIL)).resolves.toEqual({
        ok: false,
        reason: "not_configured",
      });
    }
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
