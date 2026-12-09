// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { track } from "./track";

afterEach(() => {
  delete window.dataLayer;
});

describe("track", () => {
  it("pushes the event and its params to the dataLayer", () => {
    track("whatsapp_click", { path: "/aparelhos-auditivos/serene" });
    expect(window.dataLayer).toEqual([
      { event: "whatsapp_click", path: "/aparelhos-auditivos/serene" },
    ]);

    // Não apaga o que outra ferramenta já gravou.
    track("phone_click");
    expect(window.dataLayer).toEqual([
      { event: "whatsapp_click", path: "/aparelhos-auditivos/serene" },
      { event: "phone_click" },
    ]);
  });
});
