import { describe, expect, it } from "vitest";
import { inicioDaSemana, origemDoLead } from "./lead";

describe("origemDoLead", () => {
  it("prefers the campaign and names each page", () => {
    expect(origemDoLead("vitrine_modelo", { utm_source: "instagram" })).toBe("Instagram");
    expect(origemDoLead("vitrine", { utm_source: " Google " })).toBe("Google");
    expect(origemDoLead("vitrine", { utm_source: "facebook" })).toBe("Facebook");
    expect(origemDoLead("vitrine", { utm_source: "panfleto-feira" })).toBe("panfleto-feira");
    expect(origemDoLead("vitrine", { utm_source: "constructor" })).toBe("constructor");
    expect(origemDoLead("vitrine", { utm_medium: "social" })).toBe("Vitrine");
    expect(origemDoLead("vitrine_modelo", {})).toBe("Página do modelo");
    expect(origemDoLead("lp_aparelhos", { utm_source: "" })).toBe("Landing aparelhos");
    expect(origemDoLead("site", null)).toBe("Site");
    expect(origemDoLead("feira", {})).toBe("feira");
  });
});

describe("inicioDaSemana", () => {
  it("starts on monday in campo grande", () => {
    const segunda = "2026-12-21T04:00:00.000Z";
    // Segunda 00:00, terça ao meio-dia e domingo 23:59 em Campo Grande.
    for (const agora of [segunda, "2026-12-22T16:00:00Z", "2026-12-28T03:59:59Z"])
      expect(inicioDaSemana(new Date(agora)).toISOString()).toBe(segunda);
    // Em UTC já é segunda; em Campo Grande ainda é domingo.
    expect(inicioDaSemana(new Date("2026-12-21T03:59:59Z")).toISOString()).toBe(
      "2026-12-14T04:00:00.000Z",
    );
  });
});
