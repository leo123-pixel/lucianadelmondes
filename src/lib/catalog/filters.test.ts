import { describe, expect, it } from "vitest";
import { applyFiltro, FILTROS, parseFiltro } from "./filters";
import { catalogModel } from "./test-fixtures";

const discreto = catalogModel({ slug: "discreto", isDiscreet: true });
const recarregavel = catalogModel({ slug: "recarregavel", rechargeable: true });
const comApp = catalogModel({ slug: "com-app", connectivity: ["app"] });
const comBluetooth = catalogModel({ slug: "com-bluetooth", connectivity: ["bluetooth"] });
const soStreaming = catalogModel({ slug: "so-streaming", connectivity: ["streaming"] });
const profunda = catalogModel({ slug: "profunda", hearingLossDegrees: ["severa", "profunda"] });
const severa = catalogModel({ slug: "severa", hearingLossDegrees: ["moderada", "severa"] });
const todos = [discreto, recarregavel, comApp, comBluetooth, soStreaming, profunda, severa];

const slugs = (filtro: string | undefined) =>
  applyFiltro(todos, parseFiltro(filtro)).map((m) => m.slug);

describe("catalog filters", () => {
  it("discretos keeps only the discreet models", () => {
    expect(slugs("discretos")).toEqual(["discreto"]);
  });

  it("recarregaveis keeps only the rechargeable models", () => {
    expect(slugs("recarregaveis")).toEqual(["recarregavel"]);
  });

  it("conectam-ao-celular keeps models with the app or bluetooth and leaves streaming only out", () => {
    expect(slugs("conectam-ao-celular")).toEqual(["com-app", "com-bluetooth"]);
  });

  it("perdas-profundas keeps models for profound loss and leaves severe only out", () => {
    expect(slugs("perdas-profundas")).toEqual(["profunda"]);
  });

  it("an unknown or missing filter shows every model", () => {
    const all = todos.map((m) => m.slug);
    expect(slugs(undefined)).toEqual(all);
    expect(slugs("")).toEqual(all);
    expect(slugs("baratos")).toEqual(all);
    expect(slugs("toString")).toEqual(all);
    expect(
      applyFiltro(todos, parseFiltro(["discretos", "recarregaveis"])).map((m) => m.slug),
    ).toEqual(all);
  });

  it("reads only the four filter values", () => {
    expect(FILTROS.map((f) => parseFiltro(f.value))).toEqual(FILTROS.map((f) => f.value));
    expect(parseFiltro("toString")).toBeNull();
    expect(parseFiltro("__proto__")).toBeNull();
    expect(parseFiltro("Discretos")).toBeNull();
  });

  it("offers the four chips of the capture in order", () => {
    expect(FILTROS.map((f) => f.label)).toEqual([
      "Discretos",
      "Recarregáveis",
      "Conectam ao celular",
      "Perdas profundas",
    ]);
  });
});
