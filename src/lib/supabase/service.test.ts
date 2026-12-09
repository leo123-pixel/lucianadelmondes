import { describe, expect, it } from "vitest";

describe("supabase service", () => {
  it("refuses to load outside the server", async () => {
    // Sem a condição "react-server", o pacote server-only lança ao ser importado,
    // como acontece num Client Component.
    await expect(import("./service")).rejects.toThrow(
      "This module cannot be imported from a Client Component module",
    );
  });
});
