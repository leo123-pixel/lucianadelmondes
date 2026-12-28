import { describe, expect, it } from "vitest";
import { metadadosDaPagina, robotsDoAmbiente } from "./metadados";

const PROD = {
  NEXT_PUBLIC_SITE_URL: "https://www.plenitudecentroauditivo.com.br/",
  VERCEL_ENV: "production",
};
const PREVIEW = {
  NEXT_PUBLIC_SITE_URL: "https://www.plenitudecentroauditivo.com.br",
  VERCEL_ENV: "preview",
};

const PAGINA = {
  caminho: "/a-clinica",
  titulo: "A clínica | Plenitude Centro Auditivo",
  descricao: "Conheça a clínica.",
};

describe("metadadosDaPagina", () => {
  it("builds an absolute canonical without the query", () => {
    const m = metadadosDaPagina({ ...PAGINA, caminho: "/blog?q=zumbido&pagina=2" }, PROD);
    expect(m.alternates?.canonical).toBe("https://www.plenitudecentroauditivo.com.br/blog");
    expect((m.openGraph as { url?: string }).url).toBe(
      "https://www.plenitudecentroauditivo.com.br/blog",
    );
    expect(metadadosDaPagina({ ...PAGINA, caminho: "/" }, PROD).alternates?.canonical).toBe(
      "https://www.plenitudecentroauditivo.com.br/",
    );
  });

  it("sets the open graph and twitter tags", () => {
    const m = metadadosDaPagina(PAGINA, PROD);
    expect(m.title).toBe(PAGINA.titulo);
    expect(m.description).toBe(PAGINA.descricao);
    expect(m.openGraph).toMatchObject({
      title: PAGINA.titulo,
      description: PAGINA.descricao,
      url: "https://www.plenitudecentroauditivo.com.br/a-clinica",
      type: "website",
      locale: "pt_BR",
    });
    expect((m.openGraph as { images?: unknown[] }).images).toHaveLength(1);
    expect(m.twitter).toMatchObject({ card: "summary_large_image", title: PAGINA.titulo });
  });

  it("uses the default share image when the page has none", () => {
    const sem = metadadosDaPagina(PAGINA, PROD);
    expect((sem.openGraph as { images: unknown[] }).images[0]).toMatchObject({
      url: "https://www.plenitudecentroauditivo.com.br/og/plenitude.png",
      width: 1200,
      height: 630,
    });
    expect((sem.twitter as { images: string[] }).images).toEqual([
      "https://www.plenitudecentroauditivo.com.br/og/plenitude.png",
    ]);
    const com = metadadosDaPagina(
      { ...PAGINA, imagem: { url: "https://cdn.exemplo.com/capa.jpg" } },
      PROD,
    );
    expect((com.openGraph as { images: unknown[] }).images[0]).toMatchObject({
      url: "https://cdn.exemplo.com/capa.jpg",
    });
  });

  it("marks every page noindex outside production", () => {
    expect(metadadosDaPagina(PAGINA, PREVIEW).robots).toEqual({ index: false, follow: false });
    expect(
      metadadosDaPagina(PAGINA, {
        NEXT_PUBLIC_SITE_URL: "https://www.plenitudecentroauditivo.com.br",
      }).robots,
    ).toEqual({ index: false, follow: false });
    expect(metadadosDaPagina(PAGINA, PROD).robots).toEqual({ index: true, follow: true });
  });

  it("robotsDoAmbiente indexes on the official domain", () => {
    const provisorio = { ...PROD, NEXT_PUBLIC_SITE_URL: "https://lucianadelmondes.vercel.app" };
    expect(robotsDoAmbiente(true, PROD)).toEqual({ index: true, follow: true });
    expect(robotsDoAmbiente(false, PROD)).toEqual({ index: false, follow: false });
    expect(robotsDoAmbiente(true, provisorio)).toEqual({ index: false, follow: false });
    expect(metadadosDaPagina(PAGINA, provisorio).robots).toEqual({ index: false, follow: false });
  });

  it("marks a page noindex when it is not to be indexed", () => {
    expect(metadadosDaPagina({ ...PAGINA, indexar: false }, PROD).robots).toEqual({
      index: false,
      follow: false,
    });
  });
});
