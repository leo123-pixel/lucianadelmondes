// @vitest-environment node
import { describe, expect, it, vi } from "vitest";
import { SITE } from "@/content/site";

const settings = vi.hoisted(() => ({ whatsapp: "5567900000000" }));
vi.mock("@/lib/settings", () => ({
  getPublicSettings: async () => ({ ...SITE, whatsapp: settings.whatsapp }),
}));

const { GET } = await import("./route");

describe("whatsapp route", () => {
  it("redirects to the clinic whatsapp from settings with the evaluation message", async () => {
    const response = await GET();
    expect(response.status).toBe(302);
    const location = response.headers.get("location") ?? "";
    expect(location).toMatch(/^https:\/\/wa\.me\/5567900000000\?text=/);
    expect(decodeURIComponent(location)).toContain("agendar uma avaliação auditiva");
    expect(response.headers.get("x-robots-tag")).toContain("noindex");
  });
});
