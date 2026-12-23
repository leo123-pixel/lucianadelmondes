// @vitest-environment node
import { afterEach, describe, expect, it, vi } from "vitest";
import type { BookingRow } from "./book";
import { isConcurrencyConflict, retryOnConflict } from "./retry";

vi.mock("server-only", () => ({}));

/** Respostas do `rpc` falso, uma por chamada, na ordem. */
const respostas: { data: unknown; error: unknown }[] = [];
const rpc = vi.fn((_fn: string, _args: unknown) => ({
  abortSignal: () => {
    const resposta = respostas.shift();
    if (!resposta) throw new Error("chamada inesperada ao rpc");
    return Promise.resolve(resposta);
  },
}));
vi.mock("@/lib/supabase/service", () => ({ createServiceClient: () => ({ rpc }) }));

const deadlock = { code: "40P01", message: "deadlock detected" };
const serializacao = { code: "40001", message: "could not serialize access" };

afterEach(() => {
  respostas.length = 0;
  rpc.mockClear();
  vi.restoreAllMocks();
});

describe("retryOnConflict", () => {
  it("returns the first result without retrying", async () => {
    const call = vi.fn(async () => ({ status: "ok" }));
    await expect(retryOnConflict(call)).resolves.toEqual({ status: "ok" });
    expect(call).toHaveBeenCalledTimes(1);
  });

  it("retries once on 40P01 and returns the second result", async () => {
    const call = vi
      .fn<() => Promise<{ status: string }>>()
      .mockRejectedValueOnce(deadlock)
      .mockResolvedValueOnce({ status: "ok" });
    await expect(retryOnConflict(call)).resolves.toEqual({ status: "ok" });
    expect(call).toHaveBeenCalledTimes(2);
  });

  it("retries once on 40001 and returns the second result", async () => {
    const call = vi
      .fn<() => Promise<{ status: string }>>()
      .mockRejectedValueOnce(serializacao)
      .mockResolvedValueOnce({ status: "taken" });
    await expect(retryOnConflict(call)).resolves.toEqual({ status: "taken" });
    expect(call).toHaveBeenCalledTimes(2);
  });

  it("returns taken after two concurrency failures", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    for (const [primeiro, segundo] of [
      [deadlock, deadlock],
      [deadlock, serializacao],
      [serializacao, serializacao],
    ]) {
      const call = vi
        .fn<() => Promise<unknown>>()
        .mockRejectedValueOnce(primeiro)
        .mockRejectedValueOnce(segundo)
        .mockResolvedValue({ status: "ok" });
      await expect(retryOnConflict(call)).resolves.toEqual({ status: "taken" });
      expect(call).toHaveBeenCalledTimes(2);
    }
  });

  it("does not retry other errors", async () => {
    for (const erro of [
      { code: "23P01", message: "exclusion" },
      { code: "57014", message: "canceling statement" },
      new Error("rede caiu"),
    ]) {
      const call = vi.fn<() => Promise<unknown>>().mockRejectedValue(erro);
      await expect(retryOnConflict(call)).rejects.toBe(erro);
      expect(call).toHaveBeenCalledTimes(1);
    }
  });

  it("raises another error that comes on the retry", async () => {
    const outro = { code: "57014", message: "canceling statement" };
    const call = vi
      .fn<() => Promise<unknown>>()
      .mockRejectedValueOnce(deadlock)
      .mockRejectedValueOnce(outro);
    await expect(retryOnConflict(call)).rejects.toBe(outro);
    expect(call).toHaveBeenCalledTimes(2);
  });

  it("knows only the two concurrency codes", () => {
    expect(isConcurrencyConflict(deadlock)).toBe(true);
    expect(isConcurrencyConflict(serializacao)).toBe(true);
    expect(isConcurrencyConflict({ code: "40P02" })).toBe(false);
    expect(isConcurrencyConflict(null)).toBe(false);
    expect(isConcurrencyConflict("40P01")).toBe(false);
  });
});

describe("repository with retry", () => {
  it("book saves on the retry after a deadlock", async () => {
    const { serviceBookingRepository } = await import("./repository");
    respostas.push(
      { data: null, error: deadlock },
      {
        data: { status: "ok", appointment_id: "a1", ends_at: "2031-03-01T13:40:00Z" },
        error: null,
      },
    );
    await expect(serviceBookingRepository().book(linha)).resolves.toEqual({
      status: "ok",
      appointmentId: "a1",
      endsAt: "2031-03-01T13:40:00.000Z",
    });
    expect(rpc).toHaveBeenCalledTimes(2);
    expect(rpc.mock.calls.map((c) => c[0])).toEqual(["book_appointment", "book_appointment"]);
  });

  it("book returns taken after two concurrency failures", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const { serviceBookingRepository } = await import("./repository");
    respostas.push({ data: null, error: deadlock }, { data: null, error: deadlock });
    await expect(serviceBookingRepository().book(linha)).resolves.toEqual({ status: "taken" });
    expect(rpc).toHaveBeenCalledTimes(2);
  });

  it("book raises other errors without a retry", async () => {
    const { serviceBookingRepository } = await import("./repository");
    const outro = { code: "57014", message: "canceling statement" };
    respostas.push({ data: null, error: outro });
    await expect(serviceBookingRepository().book(linha)).rejects.toBe(outro);
    expect(rpc).toHaveBeenCalledTimes(1);
  });

  it("reschedule returns taken after two concurrency failures", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const { serviceLinkRepository } = await import("./repository");
    respostas.push({ data: null, error: deadlock }, { data: null, error: serializacao });
    await expect(
      serviceLinkRepository().reschedule("hash", "2031-03-01T13:00:00Z", "r", "c"),
    ).resolves.toEqual({ status: "taken" });
    expect(rpc.mock.calls.map((c) => c[0])).toEqual([
      "reschedule_appointment",
      "reschedule_appointment",
    ]);
  });
});

const linha: BookingRow = {
  typeId: "tipo",
  modality: "presencial",
  startsAt: "2031-03-01T13:00:00.000Z",
  name: "Maria",
  whatsapp: "67991272015",
  email: "maria@exemplo.com",
  consentAt: "2031-01-01T00:00:00.000Z",
  consentVersion: "v",
  interestModelId: null,
  source: "agendar",
  utm: {},
  rescheduleHash: "r",
  cancelHash: "c",
};
