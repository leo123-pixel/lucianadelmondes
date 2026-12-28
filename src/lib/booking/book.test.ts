// @vitest-environment node
import { describe, expect, it, vi } from "vitest";
import {
  BOOKING_COPY,
  type BookedEvent,
  type BookingDeps,
  type BookingInput,
  type BookingRepository,
  type BookingRow,
  bookAppointment,
} from "./book";
import type { BookableType, FreeTimes } from "./free-times";
import { verifyBookingToken } from "./tokens";

vi.mock("server-only", () => ({}));

/** Respostas do `rpc` do cliente de serviço falso, uma por chamada (C6, RC-03). */
const respostasRpc: { data: unknown; error: unknown }[] = [];
vi.mock("@/lib/supabase/service", () => ({
  createServiceClient: () => ({
    rpc: () => ({
      abortSignal: () => Promise.resolve(respostasRpc.shift() ?? { data: null, error: null }),
    }),
  }),
}));

const SECRET = "segredo-de-teste-com-pelo-menos-32-caracteres";
const NOW = new Date("2025-01-13T10:00:00Z");

const avaliacao: BookableType = {
  id: "tipo-avaliacao",
  slug: "avaliacao-auditiva",
  name: "Avaliação auditiva",
  durationMinutes: 40,
  bufferMinutes: 0,
  allowsPresential: true,
  allowsTeleconsult: true,
  isActive: true,
  bookableOnline: true,
};
const adaptacao: BookableType = {
  ...avaliacao,
  id: "tipo-adaptacao",
  slug: "adaptacao",
  name: "Adaptação de aparelho",
  allowsTeleconsult: false,
};

const LIVRES = [
  { date: "2025-01-14", times: ["2025-01-14T12:00:00.000Z", "2025-01-14T12:30:00.000Z"] },
  { date: "2025-01-15", times: ["2025-01-15T12:00:00.000Z"] },
];

function input(overrides: Partial<BookingInput> = {}): BookingInput {
  return {
    typeSlug: "avaliacao-auditiva",
    modality: "presencial",
    startsAt: "2025-01-14T12:00:00.000Z",
    patient: {
      name: "Maria Souza",
      whatsapp: "(67) 99127-2015",
      email: "maria@exemplo.com",
      consent: true,
    },
    modelSlug: "",
    source: "agendar",
    utm: { utm_source: "google" },
    isBot: false,
    ip: "10.0.0.1",
    ...overrides,
  };
}

type Setup = {
  types?: Record<string, BookableType>;
  bookResult?: Awaited<ReturnType<BookingRepository["book"]>>;
  bookError?: Error;
  freeTimesAfter?: FreeTimes;
  emailSent?: boolean;
};

function deps(setup: Setup = {}) {
  const rows: BookingRow[] = [];
  const types = setup.types ?? { "avaliacao-auditiva": avaliacao, adaptacao };
  let calls = 0;
  const freeTimes = vi.fn(async (slug: string): Promise<FreeTimes> => {
    calls++;
    if (calls > 1 && setup.freeTimesAfter) return setup.freeTimesAfter;
    const type = types[slug] ?? null;
    return { type, days: type ? LIVRES : [] };
  });
  const repo: BookingRepository = {
    activeModel: vi.fn(async (slug: string) =>
      slug === "beltone-envision" ? { id: "modelo-envision", name: "Beltone Envision" } : null,
    ),
    book: vi.fn(async (row: BookingRow) => {
      if (setup.bookError) throw setup.bookError;
      if (setup.bookResult?.status === "taken") return setup.bookResult;
      rows.push(row);
      return (
        setup.bookResult ?? {
          status: "ok" as const,
          appointmentId: "agendamento-1",
          endsAt: "2025-01-14T12:40:00.000Z",
        }
      );
    }),
  };
  const onBooked = vi.fn(async (_event: BookedEvent): Promise<{ emailSent: boolean }> => ({
    emailSent: setup.emailSent ?? true,
  }));
  const d: BookingDeps = {
    repo,
    freeTimes,
    rateLimit: vi.fn(async () => ({ allowed: true })),
    secret: SECRET,
    now: () => NOW,
    onBooked,
  };
  return { d, rows, repo, onBooked, freeTimes };
}

describe("book", () => {
  it("saves a valid booking with the type modality start consent origin utm and two tokens", async () => {
    const { d, rows, onBooked } = deps();
    const state = await bookAppointment(input({ modality: "teleconsulta" }), d);

    expect(state).toEqual({
      status: "booked",
      summary: {
        modality: "teleconsulta",
        startsAt: "2025-01-14T12:00:00.000Z",
        email: "maria@exemplo.com",
        emailSent: true,
      },
    });
    expect(rows).toHaveLength(1);
    const row = rows[0];
    expect(row).toMatchObject({
      typeId: "tipo-avaliacao",
      modality: "teleconsulta",
      startsAt: "2025-01-14T12:00:00.000Z",
      name: "Maria Souza",
      whatsapp: "67991272015",
      email: "maria@exemplo.com",
      consentAt: NOW.toISOString(),
      consentVersion: "2026-12-10",
      interestModelId: null,
      source: "agendar",
      utm: { utm_source: "google" },
    });
    // Os tokens entregues ao E6 conferem com os hashes gravados, um por finalidade.
    const event = onBooked.mock.calls[0][0];
    expect(verifyBookingToken(event.rescheduleToken, SECRET)).toBe(row.rescheduleHash);
    expect(verifyBookingToken(event.cancelToken, SECRET)).toBe(row.cancelHash);
    expect(row.rescheduleHash).not.toBe(row.cancelHash);
    expect(event).toMatchObject({ appointmentId: "agendamento-1", typeName: "Avaliação auditiva" });
  });

  it("invalid data saves nothing and gives the errors", async () => {
    const { d, repo } = deps();
    const state = await bookAppointment(
      input({ patient: { name: "M", whatsapp: "1", email: "x", consent: false } }),
      d,
    );
    expect(state.status).toBe("invalid");
    expect(Object.keys((state as { errors: object }).errors).sort()).toEqual([
      "consent",
      "email",
      "name",
      "whatsapp",
    ]);
    expect(repo.book).not.toHaveBeenCalled();
  });

  it("honeypot saves nothing and answers booked", async () => {
    const { d, repo } = deps();
    const state = await bookAppointment(input({ isBot: true }), d);
    expect(state).toEqual({
      status: "booked",
      summary: {
        modality: "presencial",
        startsAt: "2025-01-14T12:00:00.000Z",
        email: "maria@exemplo.com",
        emailSent: true,
      },
    });
    expect(repo.book).not.toHaveBeenCalled();
    expect(d.rateLimit).not.toHaveBeenCalled();
  });

  it("sixth booking from an ip in an hour is rate limited", async () => {
    const { d, rows } = deps();
    const counts = new Map<string, number>();
    d.rateLimit = vi.fn(async (key: string, options: { windowSeconds: number; max: number }) => {
      expect(options).toEqual({ windowSeconds: 3600, max: 5 });
      const n = (counts.get(key) ?? 0) + 1;
      counts.set(key, n);
      return { allowed: n <= options.max };
    });
    const starts = [
      "2025-01-14T12:00:00.000Z",
      "2025-01-14T12:30:00.000Z",
      "2025-01-15T12:00:00.000Z",
    ];
    for (let i = 0; i < 5; i++) {
      const state = await bookAppointment(input({ startsAt: starts[i % 3] }), d);
      expect(state.status).toBe("booked");
    }
    const sexto = await bookAppointment(input(), d);
    expect(sexto).toEqual({ status: "rate_limited", message: BOOKING_COPY.rateLimited });
    expect(sexto).toEqual({
      status: "rate_limited",
      message: "Muitas tentativas. Tente de novo mais tarde ou fale com a clínica pelo WhatsApp.",
    });
    expect(rows).toHaveLength(5);
    expect([...counts.keys()]).toEqual(["agendamento:10.0.0.1"]);
    // Outro IP tem o seu próprio limite.
    expect((await bookAppointment(input({ ip: "10.0.0.2" }), d)).status).toBe("booked");
  });

  it("start outside the free times is treated as taken", async () => {
    // Fora da grade, dentro da antecedência ou depois do horizonte: o motor não devolve.
    for (const startsAt of [
      "2025-01-14T12:10:00.000Z",
      "2025-01-13T12:00:00.000Z",
      "2025-03-01T12:00:00.000Z",
      "não é data",
    ]) {
      const { d, repo } = deps();
      const state = await bookAppointment(input({ startsAt }), d);
      expect(state).toEqual({
        status: "taken",
        message: "Este horário acabou de ser reservado. Escolha outro, por favor.",
        days: LIVRES,
      });
      expect(repo.book).not.toHaveBeenCalled();
    }
    // O mesmo instante escrito com fuso também vale.
    const { d, rows } = deps();
    expect(
      (await bookAppointment(input({ startsAt: "2025-01-14T08:00:00-04:00" }), d)).status,
    ).toBe("booked");
    expect(rows[0].startsAt).toBe("2025-01-14T12:00:00.000Z");
  });

  it("taken by the database returns the fresh free times", async () => {
    const fresh = {
      type: avaliacao,
      days: [{ date: "2025-01-15", times: ["2025-01-15T12:00:00.000Z"] }],
    };
    const { d } = deps({ bookResult: { status: "taken" }, freeTimesAfter: fresh });
    const state = await bookAppointment(input(), d);
    expect(state).toEqual({ status: "taken", message: BOOKING_COPY.taken, days: fresh.days });
  });

  it("modality the type does not allow saves nothing", async () => {
    const { d, repo } = deps();
    const state = await bookAppointment(
      input({ typeSlug: "adaptacao", modality: "teleconsulta" }),
      d,
    );
    expect(state).toEqual({ status: "error", message: BOOKING_COPY.error });
    const outra = await bookAppointment(input({ modality: "domicilio" }), d);
    expect(outra).toEqual({ status: "error", message: BOOKING_COPY.error });
    const desconhecido = await bookAppointment(input({ typeSlug: "manutencao-e-limpeza" }), d);
    expect(desconhecido).toEqual({ status: "error", message: BOOKING_COPY.error });
    expect(repo.book).not.toHaveBeenCalled();
  });

  it("saves the active model from the slug and null otherwise", async () => {
    const ativo = deps();
    await bookAppointment(input({ modelSlug: "beltone-envision" }), ativo.d);
    expect(ativo.rows[0].interestModelId).toBe("modelo-envision");

    const desconhecido = deps();
    await bookAppointment(input({ modelSlug: "modelo-que-nao-existe" }), desconhecido.d);
    expect(desconhecido.rows[0].interestModelId).toBeNull();

    const vazio = deps();
    await bookAppointment(input({ modelSlug: "" }), vazio.d);
    expect(vazio.rows[0].interestModelId).toBeNull();
    expect(vazio.repo.activeModel).not.toHaveBeenCalled();
  });

  it("database failure answers the error and keeps the data", async () => {
    const { d } = deps({ bookError: new Error("conexão perdida") });
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    const state = await bookAppointment(input(), d);
    expect(state).toEqual({
      status: "error",
      message: "Não conseguimos concluir agora. Tente de novo ou fale com a clínica pelo WhatsApp.",
    });
    // A leitura da agenda fora também é erro, não horário tomado.
    const leitura = deps();
    leitura.d.freeTimes = async () => {
      throw new Error("agenda fora");
    };
    expect(await bookAppointment(input(), leitura.d)).toEqual({
      status: "error",
      message: BOOKING_COPY.error,
    });
    spy.mockRestore();
  });
});

describe("booking book", () => {
  it("returns booked with emailSent false when the e-mail fails", async () => {
    const { d, rows } = deps({ emailSent: false });
    const state = await bookAppointment(input(), d);
    expect(state).toEqual({
      status: "booked",
      summary: {
        modality: "presencial",
        startsAt: "2025-01-14T12:00:00.000Z",
        email: "maria@exemplo.com",
        emailSent: false,
      },
    });
    expect(rows).toHaveLength(1);

    // O aviso que lança também conta como e-mail não enviado, e o agendamento fica.
    const falha = deps();
    falha.d.onBooked = async () => {
      throw new Error("envio fora");
    };
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    const quebrado = await bookAppointment(input(), falha.d);
    spy.mockRestore();
    expect(quebrado).toMatchObject({ status: "booked", summary: { emailSent: false } });
    expect(falha.rows).toHaveLength(1);

    // Sem o hook, nenhum e-mail sai.
    const semAviso = deps();
    semAviso.d.onBooked = undefined;
    expect(await bookAppointment(input(), semAviso.d)).toMatchObject({
      status: "booked",
      summary: { emailSent: false },
    });
  });

  it("hands the notice the end whatsapp source utm and the interest model name", async () => {
    const { d, onBooked } = deps();
    await bookAppointment(input({ modelSlug: "beltone-envision", source: "landing-avaliacao" }), d);
    expect(onBooked).toHaveBeenCalledTimes(1);
    expect(onBooked.mock.calls[0][0]).toMatchObject({
      appointmentId: "agendamento-1",
      typeName: "Avaliação auditiva",
      modality: "presencial",
      startsAt: "2025-01-14T12:00:00.000Z",
      endsAt: "2025-01-14T12:40:00.000Z",
      name: "Maria Souza",
      email: "maria@exemplo.com",
      whatsapp: "67991272015",
      source: "landing-avaliacao",
      utm: { utm_source: "google" },
      interestModelName: "Beltone Envision",
    });

    const semModelo = deps();
    await bookAppointment(input(), semModelo.d);
    expect(semModelo.onBooked.mock.calls[0][0].interestModelName).toBeNull();
  });

  it("calls no notice when nothing was saved", async () => {
    for (const [setup, overrides] of [
      [{}, { isBot: true }],
      [{}, { patient: { name: "M", whatsapp: "1", email: "x", consent: false } }],
      [{}, { startsAt: "2025-01-14T12:10:00.000Z" }],
      [{ bookResult: { status: "taken" as const } }, {}],
    ] as Array<[Setup, Partial<BookingInput>]>) {
      const { d, onBooked } = deps(setup);
      await bookAppointment(input(overrides), d);
      expect(onBooked).not.toHaveBeenCalled();
    }
  });
});

describe("booking book after a deadlock", () => {
  it("book shows the taken message when the repository reports taken after a deadlock", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const { serviceBookingRepository } = await import("./repository");
    const deadlock = { code: "40P01", message: "deadlock detected" };
    respostasRpc.push({ data: null, error: deadlock }, { data: null, error: deadlock });
    const fresh: FreeTimes = { type: avaliacao, days: [LIVRES[1]!] };
    const { d, onBooked } = deps({ freeTimesAfter: fresh });
    const state = await bookAppointment(input(), { ...d, repo: serviceBookingRepository() });
    expect(state).toEqual({ status: "taken", message: BOOKING_COPY.taken, days: fresh.days });
    expect(BOOKING_COPY.taken).toBe(
      "Este horário acabou de ser reservado. Escolha outro, por favor.",
    );
    expect(onBooked).not.toHaveBeenCalled();
    expect(error).not.toHaveBeenCalled();
    expect(respostasRpc).toHaveLength(0);
    vi.restoreAllMocks();
  });
});
