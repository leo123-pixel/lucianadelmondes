// @vitest-environment node
import { describe, expect, it, vi } from "vitest";
import { BOOKING_COPY } from "./book";
import type { FreeTimes } from "./free-times";
import {
  type CancelledEvent,
  cancelByLink,
  type LinkDbStatus,
  type LinkDeps,
  type LinkRepository,
  readBookingLink,
  type RescheduledEvent,
  rescheduleByLink,
  type TokenRow,
} from "./link";
import { createBookingToken, hashBookingToken } from "./tokens";

const SECRET = "s".repeat(40);
const NOW = new Date("2031-03-10T12:00:00.000Z");
const STARTS = "2031-03-14T14:00:00.000Z"; // 4 dias depois
const NEW_START = "2031-03-17T13:00:00.000Z";
const NEW_END = "2031-03-17T13:40:00.000Z";
const CONTACT = { name: "Maria Souza", email: "maria@example.com", whatsapp: "67999990000" };

const DEADLINE_MESSAGE =
  "Faltam menos de 24 horas para o seu horário. Para mudar ou cancelar, fale com a clínica pelo WhatsApp.";
const EXPIRED_MESSAGE = "Este link não vale mais. Fale com a clínica pelo WhatsApp.";
const INVALID_MESSAGE = "Este link não é válido. Fale com a clínica pelo WhatsApp.";

function row(
  over: Partial<TokenRow> = {},
  appointment: Partial<TokenRow["appointment"]> = {},
): TokenRow {
  return {
    purpose: "reschedule",
    expiresAt: STARTS,
    usedAt: null,
    contact: CONTACT,
    ...over,
    appointment: {
      id: "agendamento-1",
      status: "confirmado",
      typeSlug: "avaliacao-auditiva",
      typeName: "Avaliação auditiva",
      modality: "presencial",
      startsAt: STARTS,
      endsAt: "2031-03-14T14:40:00.000Z",
      ...appointment,
    },
  };
}

function setup(tokenRow: TokenRow | null, dbStatus: LinkDbStatus = "ok", emailSent = true) {
  const { token, hash } = createBookingToken(SECRET);
  const repo = {
    tokenByHash: vi.fn(async (h: string) => (h === hash ? tokenRow : null)),
    deadlineHours: vi.fn(async () => 24),
    reschedule: vi.fn(
      async (
        ..._args: [string, string, string, string]
      ): Promise<Awaited<ReturnType<LinkRepository["reschedule"]>>> =>
        dbStatus === "ok"
          ? { status: dbStatus, sequence: 2, endsAt: NEW_END }
          : { status: dbStatus },
    ),
    cancel: vi.fn(async (_hash: string) => dbStatus),
  } satisfies LinkRepository;
  const freeDays: FreeTimes = {
    type: null,
    days: [{ date: "2031-03-17", times: [NEW_START, "2031-03-17T14:00:00.000Z"] }],
  };
  const freeTimes = vi.fn(async (_slug: string) => freeDays);
  const onRescheduled = vi.fn(async (_event: RescheduledEvent) => ({ emailSent }));
  const onCancelled = vi.fn(async (_event: CancelledEvent) => ({ emailSent }));
  const deps: LinkDeps = {
    repo,
    secret: SECRET,
    now: () => NOW,
    freeTimes,
    onRescheduled,
    onCancelled,
  };
  return { token, hash, repo, freeTimes, onRescheduled, onCancelled, deps };
}

describe("booking link", () => {
  it("a valid reschedule or cancel token shows the type modality and start without patient data", async () => {
    // Mesmo que a leitura traga dados do paciente, o link não os mostra.
    const withPatient = row({}, {
      name: "Maria",
      whatsapp: "67999990000",
      email: "maria@example.com",
    } as Partial<TokenRow["appointment"]>);
    const r = setup(withPatient);
    const view = await readBookingLink(r.token, r.deps);
    expect(view).toEqual({
      kind: "reschedule",
      appointment: {
        typeSlug: "avaliacao-auditiva",
        typeName: "Avaliação auditiva",
        modality: "presencial",
        startsAt: STARTS,
      },
    });
    expect(JSON.stringify(view)).not.toMatch(/Maria|67999990000|example\.com/);

    const c = setup(row({ purpose: "cancel" }));
    expect((await readBookingLink(c.token, c.deps)).kind).toBe("cancel");
  });

  it("a bad signature or a hash with no row reads as invalid", async () => {
    const r = setup(row());
    const [body, signature] = r.token.split(".");
    const flipped = `${body}.${signature.startsWith("A") ? "B" : "A"}${signature.slice(1)}`;
    expect(await readBookingLink(flipped, r.deps)).toEqual({ kind: "invalid" });
    expect(await readBookingLink("qualquer-coisa", r.deps)).toEqual({ kind: "invalid" });
    expect(r.repo.tokenByHash).not.toHaveBeenCalled();

    const other = createBookingToken(SECRET);
    expect(await readBookingLink(other.token, r.deps)).toEqual({ kind: "invalid" });
    expect(r.repo.tokenByHash).toHaveBeenCalledWith(hashBookingToken(other.token));

    for (const result of [
      await rescheduleByLink(flipped, NEW_START, r.deps),
      await cancelByLink(other.token, r.deps),
    ]) {
      expect(result).toEqual({ status: "invalid", message: INVALID_MESSAGE });
    }
    expect(r.repo.reschedule).not.toHaveBeenCalled();
    expect(r.repo.cancel).not.toHaveBeenCalled();
  });

  it("expired used or cancelled reads as expired", async () => {
    const cases = [
      row({ expiresAt: NOW.toISOString() }),
      row({ usedAt: "2031-03-09T10:00:00.000Z" }),
      row({}, { status: "cancelado" }),
      row({ purpose: "cancel", usedAt: "2031-03-09T10:00:00.000Z" }),
    ];
    for (const tokenRow of cases) {
      const r = setup(tokenRow);
      expect(await readBookingLink(r.token, r.deps)).toEqual({ kind: "expired" });
      const action =
        tokenRow.purpose === "cancel"
          ? await cancelByLink(r.token, r.deps)
          : await rescheduleByLink(r.token, NEW_START, r.deps);
      expect(action).toEqual({ status: "expired", message: EXPIRED_MESSAGE });
      expect(r.repo.reschedule).not.toHaveBeenCalled();
      expect(r.repo.cancel).not.toHaveBeenCalled();
    }
  });

  it("inside the deadline reads as deadline and refuses changes", async () => {
    // 23h59 antes do horário: dentro do prazo de 24 horas.
    const starts = new Date(NOW.getTime() + 24 * 3600_000 - 60_000).toISOString();
    for (const purpose of ["reschedule", "cancel"] as const) {
      const r = setup(row({ purpose, expiresAt: starts }, { startsAt: starts }));
      expect(await readBookingLink(r.token, r.deps)).toEqual({ kind: "deadline", hours: 24 });
      const action =
        purpose === "cancel"
          ? await cancelByLink(r.token, r.deps)
          : await rescheduleByLink(r.token, NEW_START, r.deps);
      expect(action).toEqual({ status: "deadline", message: DEADLINE_MESSAGE });
      expect(r.repo.reschedule).not.toHaveBeenCalled();
      expect(r.repo.cancel).not.toHaveBeenCalled();
    }

    // Exatamente 24 horas antes ainda é dentro do prazo; 24h01 antes, não.
    const edge = new Date(NOW.getTime() + 24 * 3600_000).toISOString();
    const atEdge = setup(row({ expiresAt: edge }, { startsAt: edge }));
    expect((await readBookingLink(atEdge.token, atEdge.deps)).kind).toBe("deadline");
    const outside = new Date(NOW.getTime() + 24 * 3600_000 + 60_000).toISOString();
    const free = setup(row({ expiresAt: outside }, { startsAt: outside }));
    expect((await readBookingLink(free.token, free.deps)).kind).toBe("reschedule");

    // O banco também pode recusar (o relógio andou entre a leitura e a gravação).
    const late = setup(row(), "deadline");
    expect(await rescheduleByLink(late.token, NEW_START, late.deps)).toEqual({
      status: "deadline",
      message: DEADLINE_MESSAGE,
    });
  });

  it("reschedule moves to a free time with two new tokens", async () => {
    const r = setup(row());
    const result = await rescheduleByLink(r.token, "2031-03-17T09:00:00-04:00", r.deps);
    expect(result).toEqual({ status: "rescheduled", startsAt: NEW_START, emailSent: true });

    expect(r.repo.reschedule).toHaveBeenCalledTimes(1);
    const [oldHash, startsAt, rescheduleHash, cancelHash] = r.repo.reschedule.mock.calls[0];
    expect(oldHash).toBe(r.hash);
    expect(startsAt).toBe(NEW_START);
    expect(rescheduleHash).toMatch(/^[0-9a-f]{64}$/);
    expect(cancelHash).toMatch(/^[0-9a-f]{64}$/);
    expect(new Set([oldHash, rescheduleHash, cancelHash]).size).toBe(3);

    expect(r.onRescheduled).toHaveBeenCalledTimes(1);
    const [event] = r.onRescheduled.mock.calls[0] as unknown as [
      { startsAt: string; rescheduleToken: string; cancelToken: string },
    ];
    expect(event.startsAt).toBe(NEW_START);
    expect(hashBookingToken(event.rescheduleToken)).toBe(rescheduleHash);
    expect(hashBookingToken(event.cancelToken)).toBe(cancelHash);
  });

  it("reschedule to a time that is not free or taken in the database keeps the old time", async () => {
    const r = setup(row());
    const notFree = await rescheduleByLink(r.token, "2031-03-17T20:00:00.000Z", r.deps);
    expect(notFree).toMatchObject({ status: "taken", message: BOOKING_COPY.taken });
    expect(r.repo.reschedule).not.toHaveBeenCalled();

    const t = setup(row(), "taken");
    const fresh: FreeTimes = {
      type: null,
      days: [{ date: "2031-03-18", times: ["2031-03-18T13:00:00.000Z"] }],
    };
    t.freeTimes.mockResolvedValueOnce({
      type: null,
      days: [{ date: "2031-03-17", times: [NEW_START] }],
    });
    t.freeTimes.mockResolvedValueOnce(fresh);
    expect(await rescheduleByLink(t.token, NEW_START, t.deps)).toEqual({
      status: "taken",
      message: BOOKING_COPY.taken,
      days: fresh.days,
    });
    expect(t.repo.reschedule).toHaveBeenCalledTimes(1);
    expect(t.onRescheduled).not.toHaveBeenCalled();
  });

  it("a token of the other purpose does nothing", async () => {
    const r = setup(row({ purpose: "cancel" }));
    expect(await rescheduleByLink(r.token, NEW_START, r.deps)).toEqual({
      status: "invalid",
      message: INVALID_MESSAGE,
    });
    const c = setup(row({ purpose: "reschedule" }));
    expect(await cancelByLink(c.token, c.deps)).toEqual({
      status: "invalid",
      message: INVALID_MESSAGE,
    });
    expect(r.repo.reschedule).not.toHaveBeenCalled();
    expect(c.repo.cancel).not.toHaveBeenCalled();
  });

  it("cancel sets cancelled with the database answer", async () => {
    const r = setup(row({ purpose: "cancel" }));
    expect(await cancelByLink(r.token, r.deps)).toEqual({ status: "cancelled", emailSent: true });
    expect(r.repo.cancel).toHaveBeenCalledWith(r.hash);
    expect(r.onCancelled).toHaveBeenCalledTimes(1);

    const used = setup(row({ purpose: "cancel" }), "expired");
    expect(await cancelByLink(used.token, used.deps)).toEqual({
      status: "expired",
      message: EXPIRED_MESSAGE,
    });
  });

  it("a database failure answers the error", async () => {
    const r = setup(row({ purpose: "cancel" }));
    r.repo.cancel.mockRejectedValueOnce(new Error("timeout"));
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(await cancelByLink(r.token, r.deps)).toEqual({
      status: "error",
      message: BOOKING_COPY.error,
    });
    const t = setup(row());
    t.repo.tokenByHash.mockRejectedValueOnce(new Error("timeout"));
    expect(await rescheduleByLink(t.token, NEW_START, t.deps)).toEqual({
      status: "error",
      message: BOOKING_COPY.error,
    });
    spy.mockRestore();
  });

  it("calls no notice when the reschedule or cancel is refused", async () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    // O banco recusa depois da leitura.
    for (const status of ["taken", "expired", "deadline", "invalid"] as const) {
      const r = setup(row(), status);
      const result = await rescheduleByLink(r.token, NEW_START, r.deps);
      expect(result.status).toBe(status);
      expect(r.repo.reschedule).toHaveBeenCalledTimes(1);
      expect(r.onRescheduled).not.toHaveBeenCalled();
      expect(r.onCancelled).not.toHaveBeenCalled();
    }
    for (const status of ["expired", "deadline", "invalid"] as const) {
      const c = setup(row({ purpose: "cancel" }), status);
      expect((await cancelByLink(c.token, c.deps)).status).toBe(status);
      expect(c.repo.cancel).toHaveBeenCalledTimes(1);
      expect(c.onRescheduled).not.toHaveBeenCalled();
      expect(c.onCancelled).not.toHaveBeenCalled();
    }
    // A leitura já recusa: link vencido, dentro do prazo, de outra finalidade ou inválido.
    const inside = new Date(NOW.getTime() + 3600_000).toISOString();
    for (const [tokenRow, expected] of [
      [row({ usedAt: "2031-03-09T10:00:00.000Z" }), "expired"],
      [row({}, { startsAt: inside }), "deadline"],
      [row({ purpose: "cancel" }), "invalid"],
      [null, "invalid"],
    ] as const) {
      const r = setup(tokenRow);
      expect((await rescheduleByLink(r.token, NEW_START, r.deps)).status).toBe(expected);
      const c = setup(tokenRow && { ...tokenRow, purpose: "cancel" });
      expect((await cancelByLink(c.token, c.deps)).status).toBe(
        tokenRow?.purpose === "cancel" ? "cancelled" : expected,
      );
      expect(r.onRescheduled).not.toHaveBeenCalled();
      expect(r.onCancelled).not.toHaveBeenCalled();
      expect(c.onRescheduled).not.toHaveBeenCalled();
      // Só o token de cancelar válido cancela e avisa; os recusados não avisam.
      if (tokenRow?.purpose === "cancel") expect(c.onCancelled).toHaveBeenCalledTimes(1);
      else expect(c.onCancelled).not.toHaveBeenCalled();
    }
    // Um horário que não está livre também não avisa.
    const notFree = setup(row());
    expect(
      (await rescheduleByLink(notFree.token, "2031-03-17T20:00:00.000Z", notFree.deps)).status,
    ).toBe("taken");
    expect(notFree.onRescheduled).not.toHaveBeenCalled();
    spy.mockRestore();
  });

  it("keeps the change with emailSent false when the e-mail fails", async () => {
    const r = setup(row(), "ok", false);
    expect(await rescheduleByLink(r.token, NEW_START, r.deps)).toEqual({
      status: "rescheduled",
      startsAt: NEW_START,
      emailSent: false,
    });
    expect(r.repo.reschedule).toHaveBeenCalledTimes(1);

    const c = setup(row({ purpose: "cancel" }), "ok", false);
    expect(await cancelByLink(c.token, c.deps)).toEqual({ status: "cancelled", emailSent: false });
    expect(c.repo.cancel).toHaveBeenCalledTimes(1);

    // O aviso que lança, ou nenhum aviso, também conta como e-mail não enviado.
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    const t = setup(row());
    t.onRescheduled.mockRejectedValueOnce(new Error("envio fora"));
    expect(await rescheduleByLink(t.token, NEW_START, t.deps)).toEqual({
      status: "rescheduled",
      startsAt: NEW_START,
      emailSent: false,
    });
    const u = setup(row({ purpose: "cancel" }));
    u.onCancelled.mockRejectedValueOnce(new Error("envio fora"));
    expect(await cancelByLink(u.token, u.deps)).toEqual({ status: "cancelled", emailSent: false });
    spy.mockRestore();
    const semAviso = setup(row({ purpose: "cancel" }));
    semAviso.deps.onCancelled = undefined;
    expect(await cancelByLink(semAviso.token, semAviso.deps)).toEqual({
      status: "cancelled",
      emailSent: false,
    });
  });

  it("hands the notice the appointment the old and new times the sequence and the contact", async () => {
    const r = setup(row());
    await rescheduleByLink(r.token, NEW_START, r.deps);
    expect(r.onRescheduled.mock.calls[0][0]).toMatchObject({
      appointmentId: "agendamento-1",
      typeSlug: "avaliacao-auditiva",
      typeName: "Avaliação auditiva",
      modality: "presencial",
      previousStartsAt: STARTS,
      startsAt: NEW_START,
      endsAt: NEW_END,
      sequence: 2,
      contact: CONTACT,
    });

    // Sem o fim lido do banco, o novo fim mantém a duração (40 minutos).
    const semFim = setup(row());
    semFim.repo.reschedule.mockResolvedValueOnce({ status: "ok", sequence: 1 });
    await rescheduleByLink(semFim.token, NEW_START, semFim.deps);
    expect(semFim.onRescheduled.mock.calls[0][0]).toMatchObject({
      endsAt: NEW_END,
      sequence: 1,
    });

    const c = setup(row({ purpose: "cancel" }));
    await cancelByLink(c.token, c.deps);
    expect(c.onCancelled.mock.calls[0][0]).toEqual({
      appointmentId: "agendamento-1",
      typeSlug: "avaliacao-auditiva",
      typeName: "Avaliação auditiva",
      modality: "presencial",
      startsAt: STARTS,
      contact: CONTACT,
    });
  });
});
