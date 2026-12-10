import { describe, expect, it } from "vitest";
import { SITE } from "@/content/site";
import { HORARIOS_PENDENTES, horariosLinha } from "./com-settings";

describe("opening hours line", () => {
  it("shows the hours from settings, or the marker while they are empty", () => {
    expect(horariosLinha({ ...SITE, opening_hours: [] })).toBe(HORARIOS_PENDENTES);
    expect(
      horariosLinha({
        ...SITE,
        opening_hours: [
          { days: "Seg a sex", hours: "8h às 18h" },
          { days: "Sáb", hours: "8h às 12h" },
        ],
      }),
    ).toBe("Seg a sex: 8h às 18h; Sáb: 8h às 12h");
  });
});
