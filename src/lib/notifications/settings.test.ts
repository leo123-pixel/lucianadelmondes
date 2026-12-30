import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const { SITE } = await import("@/content/site");
const { emailSettings } = await import("./settings");

beforeEach(() => {
  vi.spyOn(console, "warn").mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("notifications settings", () => {
  it("falls back to content site when settings fail", async () => {
    const expected = {
      ...SITE,
      notification_email: "contato@centroauditivoplenitude.com.br",
      reschedule_deadline_hours: 24,
    };
    await expect(
      emailSettings(async () => {
        throw new Error("banco fora");
      }),
    ).resolves.toEqual(expected);
    await expect(emailSettings(async () => null)).resolves.toEqual(expected);
  });

  it("falls back to the clinic address on the official domain", async () => {
    for (const vazio of [undefined, "", "  "]) {
      const settings = await emailSettings(async () => ({
        email: "recepcao@clinica.test",
        notification_email: vazio,
      }));
      expect(settings.notification_email, JSON.stringify(vazio)).toBe(
        "contato@centroauditivoplenitude.com.br",
      );
    }
  });

  it("reads the notification address the deadline and the public data from settings", async () => {
    const settings = await emailSettings(async () => ({
      notification_email: "avisos@clinica.test",
      email: "recepcao@clinica.test",
      address_street: "Rua Nova",
      reschedule_deadline_hours: 48,
    }));

    expect(settings.notification_email).toBe("avisos@clinica.test");
    expect(settings.email).toBe("recepcao@clinica.test");
    expect(settings.address_street).toBe("Rua Nova");
    expect(settings.reschedule_deadline_hours).toBe(48);
    expect(settings.cnpj).toBe(SITE.cnpj);
  });
});
