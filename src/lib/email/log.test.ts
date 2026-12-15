// @vitest-environment node
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const { createMailer } = await import("./mailer");
const { logEmail } = await import("./log");

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("email log", () => {
  it("records kind id and result without personal data", async () => {
    const lines: string[] = [];
    vi.spyOn(console, "info").mockImplementation((...args) => void lines.push(args.join(" ")));
    vi.spyOn(console, "warn").mockImplementation((...args) => void lines.push(args.join(" ")));
    vi.spyOn(console, "error").mockImplementation((...args) => void lines.push(args.join(" ")));
    vi.spyOn(console, "log").mockImplementation((...args) => void lines.push(args.join(" ")));

    // O provedor recusa e devolve o endereço do paciente na mensagem de erro.
    vi.stubGlobal(
      "fetch",
      vi.fn(
        async () =>
          new Response(
            JSON.stringify({
              name: "validation_error",
              message: "Invalid `to` field: maria.silva@teste.local (Maria da Silva, 67999990000)",
              statusCode: 422,
            }),
            { status: 422 },
          ),
      ),
    );
    const mail = {
      to: "maria.silva@teste.local",
      subject: "Agendamento confirmado",
      html: "<p>Olá, Maria.</p>",
      text: "Olá, Maria. WhatsApp 67999990000",
      replyTo: "contato@plenitudecentroauditivo.com.br",
    };
    const failed = await createMailer({ RESEND_API_KEY: "re_teste", EMAIL_FROM: "x <a@b.c>" }).send(
      mail,
    );

    logEmail("confirmacao", "apt-123", failed);
    logEmail("aviso-agendamento", "apt-123", { ok: true, id: "re-9" });

    expect(lines).toEqual([
      "[email] confirmacao apt-123 falhou: validation_error",
      "[email] aviso-agendamento apt-123 ok",
    ]);
    for (const line of lines) {
      expect(line).not.toMatch(/maria|silva|67999990000|@/i);
    }
  });
});
