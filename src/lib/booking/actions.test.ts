import { beforeEach, describe, expect, it, vi } from "vitest";

const bookAppointment = vi.fn();
const rescheduleByLink = vi.fn();
const cancelByLink = vi.fn();
vi.mock("./book", async (original) => ({
  ...(await original<typeof import("./book")>()),
  bookAppointment,
}));
vi.mock("./link", () => ({ rescheduleByLink, cancelByLink }));
vi.mock("./repository", () => ({
  serviceAgendaReader: () => ({ reader: "service" }),
  serviceBookingRepository: () => ({ repo: "booking" }),
  serviceLinkRepository: () => ({ repo: "link" }),
}));
vi.mock("@/env", () => ({ getServerEnv: () => ({ BOOKING_TOKEN_SECRET: "segredo-de-teste" }) }));
vi.mock("next/headers", () => ({
  headers: async () => new Headers({ "x-forwarded-for": "200.1.2.3, 10.0.0.1" }),
}));

const { submitBooking, submitReschedule, submitCancel } = await import("./actions");

function form(fields: Record<string, string>): FormData {
  const data = new FormData();
  for (const [key, value] of Object.entries(fields)) data.append(key, value);
  return data;
}

const START = "2031-03-17T13:00:00.000Z";

beforeEach(() => {
  for (const fn of [bookAppointment, rescheduleByLink, cancelByLink]) fn.mockReset();
  bookAppointment.mockResolvedValue({ status: "error", message: "x" });
  rescheduleByLink.mockResolvedValue({ status: "rescheduled", startsAt: START });
  cancelByLink.mockResolvedValue({ status: "cancelled" });
});

describe("booking actions", () => {
  it("passes the fields utm and the ip to book appointment", async () => {
    bookAppointment.mockResolvedValueOnce({
      status: "booked",
      summary: { modality: "presencial" },
    });
    const state = await submitBooking(
      { status: "idle" },
      form({
        tipo: "avaliacao-auditiva",
        modalidade: "teleconsulta",
        inicio: START,
        name: "Maria",
        whatsapp: "(67) 99999-1234",
        email: "maria@example.com",
        consent: "on",
        modelo: "trust",
        source: "landing-avaliacao",
        website: "",
        utm_source: "google",
        utm_medium: "cpc",
        utm_campaign: "avaliacao",
        utm_term: "exame de audição",
        utm_content: "anuncio-1",
      }),
    );
    expect(state).toEqual({ status: "booked", summary: { modality: "presencial" } });
    expect(bookAppointment).toHaveBeenCalledOnce();
    const [input, deps] = bookAppointment.mock.calls[0] ?? [];
    expect(input).toEqual({
      typeSlug: "avaliacao-auditiva",
      modality: "teleconsulta",
      startsAt: START,
      patient: {
        name: "Maria",
        whatsapp: "(67) 99999-1234",
        email: "maria@example.com",
        consent: true,
      },
      modelSlug: "trust",
      source: "landing-avaliacao",
      utm: {
        utm_source: "google",
        utm_medium: "cpc",
        utm_campaign: "avaliacao",
        utm_term: "exame de audição",
        utm_content: "anuncio-1",
      },
      isBot: false,
      ip: "200.1.2.3",
    });
    expect(deps.repo).toEqual({ repo: "booking" });
    expect(deps.secret).toBe("segredo-de-teste");
  });

  it("drops utm keys outside the list and a source outside the list becomes agendar", async () => {
    await submitBooking(
      { status: "idle" },
      form({
        tipo: "avaliacao-auditiva",
        name: "Maria",
        source: "admin",
        website: "https://spam.example",
        utm_source: "google",
        utm_id: "123",
        utm_foo: "bar",
        gclid: "abc",
      }),
    );
    const [input] = bookAppointment.mock.calls[0] ?? [];
    expect(input.utm).toEqual({ utm_source: "google" });
    expect(input.source).toBe("agendar");
    expect(input.isBot).toBe(true);
    // Sem a caixa marcada, o aceite chega falso.
    expect(input.patient.consent).toBe(false);
    expect(input.modelSlug).toBe("");

    await submitBooking({ status: "idle" }, form({ name: "Maria" }));
    expect(bookAppointment.mock.calls[1]?.[0].source).toBe("agendar");
  });

  it("reschedule and cancel pass the token and the new start", async () => {
    expect(
      await submitReschedule({ status: "idle" }, form({ token: " abc.def ", inicio: START })),
    ).toEqual({
      status: "rescheduled",
      startsAt: START,
    });
    const [token, startsAt, deps] = rescheduleByLink.mock.calls[0] ?? [];
    expect(token).toBe("abc.def");
    expect(startsAt).toBe(START);
    expect(deps.repo).toEqual({ repo: "link" });
    expect(deps.secret).toBe("segredo-de-teste");

    expect(await submitCancel({ status: "idle" }, form({ token: "abc.def" }))).toEqual({
      status: "cancelled",
    });
    expect(cancelByLink.mock.calls[0]?.[0]).toBe("abc.def");
  });
});
