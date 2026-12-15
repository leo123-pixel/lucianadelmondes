import { describe, expect, it } from "vitest";
import { lerParametros } from "./params";

describe("blog params", () => {
  it("reads a page that is not a positive integer as 1", () => {
    for (const pagina of [undefined, "", "0", "-2", "1.5", "2abc", "abc", " 3", "1e2", "+2"]) {
      expect(lerParametros({ pagina }).pagina).toBe(1);
    }
    expect(lerParametros({ pagina: "2" }).pagina).toBe(2);
    expect(lerParametros({ pagina: "13" }).pagina).toBe(13);
  });

  it("ignores an empty or blank search", () => {
    for (const q of [undefined, "", "   ", "\t\n ", " "]) {
      expect(lerParametros({ q }).q).toBeNull();
    }
    expect(lerParametros({ q: "  zumbido  " }).q).toBe("zumbido");
  });

  it("cuts the search at 100 characters", () => {
    const longa = "a".repeat(100) + "catarata";
    expect(lerParametros({ q: longa }).q).toBe("a".repeat(100));
    expect(lerParametros({ q: "b".repeat(100) }).q).toBe("b".repeat(100));
  });

  it("uses the first value when a parameter repeats", () => {
    expect(
      lerParametros({
        categoria: ["zumbido", "perda-auditiva"],
        q: ["audição", "zumbido"],
        pagina: ["2", "3"],
      }),
    ).toEqual({ categoria: "zumbido", q: "audição", pagina: 2 });
  });

  it("reads the category slug and drops an empty one", () => {
    expect(lerParametros({ categoria: "perda-auditiva" }).categoria).toBe("perda-auditiva");
    expect(lerParametros({ categoria: "" }).categoria).toBeNull();
    expect(lerParametros({}).categoria).toBeNull();
  });
});
