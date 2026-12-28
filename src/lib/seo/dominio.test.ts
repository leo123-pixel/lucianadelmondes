import { describe, expect, it } from "vitest";
import { noDominioOficial } from "./dominio";

const OFICIAL = "https://www.plenitudecentroauditivo.com.br";
const no = (NEXT_PUBLIC_SITE_URL?: string, VERCEL_ENV: string | undefined = "production") =>
  noDominioOficial({ NEXT_PUBLIC_SITE_URL, VERCEL_ENV });

describe("dominio oficial", () => {
  it("is only the www address over https in production", () => {
    expect(no(OFICIAL)).toBe(true);
    for (const outro of [
      "https://lucianadelmondes.vercel.app",
      "http://www.plenitudecentroauditivo.com.br",
      "https://www.plenitudecentroauditivo.com.br.exemplo.com",
      "http://localhost:3100",
      "",
      undefined,
    ]) {
      expect(no(outro), String(outro)).toBe(false);
    }
    expect(no(OFICIAL, "preview")).toBe(false);
    expect(noDominioOficial({ NEXT_PUBLIC_SITE_URL: OFICIAL })).toBe(false);
  });

  it("accepts the final slash and refuses the address without www", () => {
    expect(no(`${OFICIAL}/`)).toBe(true);
    expect(no("https://plenitudecentroauditivo.com.br")).toBe(false);
  });

  it("ignores a test domain that is not localhost", () => {
    const com = (teste: string, site: string) =>
      noDominioOficial({
        NEXT_PUBLIC_SITE_URL: site,
        VERCEL_ENV: "production",
        DOMINIO_OFICIAL_DE_TESTE: teste,
      });
    const provisorio = "https://lucianadelmondes.vercel.app";
    expect(com(provisorio, provisorio)).toBe(false);
    expect(com("http://localhost.exemplo.com", "http://localhost.exemplo.com")).toBe(false);
    expect(com(provisorio, OFICIAL)).toBe(true);
    expect(com("http://localhost:3100", "http://localhost:3100")).toBe(true);
  });
});
