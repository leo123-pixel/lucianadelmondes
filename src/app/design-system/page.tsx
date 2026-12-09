import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isDesignSystemEnabled } from "@/lib/design-system";

export const metadata: Metadata = {
  title: "Design system · Plenitude Centro Auditivo",
  robots: { index: false, follow: false },
};

const PALETTE = [
  { name: "Ouro", token: "ouro", hex: "#D6A94C", className: "bg-ouro" },
  { name: "Grafite", token: "grafite", hex: "#1D1D1C", className: "bg-grafite" },
  { name: "Off-white", token: "off-white", hex: "#F3F3F2", className: "bg-off-white" },
  { name: "Ouro luz", token: "ouro-luz", hex: "#F2DC9B", className: "bg-ouro-luz" },
  { name: "Bronze", token: "bronze", hex: "#8C6A2E", className: "bg-bronze" },
  { name: "Grafite médio", token: "grafite-medio", hex: "#383837", className: "bg-grafite-medio" },
  { name: "Cinza névoa", token: "cinza-nevoa", hex: "#C6C6C4", className: "bg-cinza-nevoa" },
];

const TYPE_SCALE = [
  { label: "H1 · Cinzel", className: "font-display text-h1 uppercase", sample: "Ouvir bem" },
  { label: "H2 · Cinzel", className: "font-display text-h2 uppercase", sample: "Escuta precisa" },
  { label: "H3 · Cinzel", className: "font-display text-h3 uppercase", sample: "Avaliação" },
  {
    label: "Lead · Cormorant Garamond",
    className: "font-body text-lead",
    sample: "Um exame mostra como está a sua audição.",
  },
  {
    label: "Texto · Cormorant Garamond",
    className: "font-body text-body",
    sample: "A perda auditiva é gradual e silenciosa.",
  },
  {
    label: "Interface · Jost",
    className: "font-ui text-ui uppercase tracking-[0.2em]",
    sample: "Agendar avaliação",
  },
  {
    label: "Eyebrow · Jost",
    className: "font-ui text-eyebrow uppercase tracking-[0.3em]",
    sample: "Em destaque",
  },
];

export default function DesignSystemPage() {
  if (!isDesignSystemEnabled()) notFound();

  return (
    <main>
      <section data-surface="dark" className="px-gutter py-section-sm">
        <div className="mx-auto max-w-site">
          <p className="font-ui text-eyebrow uppercase tracking-[0.3em] text-accent">
            Design system
          </p>
          <h1 className="mt-4 text-h1">Plenitude</h1>
          <p className="mt-6 max-w-prose text-lead text-muted">
            Tokens e componentes do site. Página interna: não aparece em produção.
          </p>
        </div>
      </section>

      <section data-surface="light" aria-labelledby="paleta" className="px-gutter py-section-sm">
        <div className="mx-auto max-w-site">
          <h2 id="paleta" className="text-h2">
            Paleta
          </h2>
          <ul className="mt-10 grid grid-cols-2 gap-6 md:grid-cols-4">
            {PALETTE.map((color) => (
              <li key={color.token} data-token={color.token}>
                <div
                  className={`h-24 rounded-card-sm border border-surface ${color.className}`}
                  aria-hidden="true"
                />
                <p className="mt-3 font-ui text-ui">{color.name}</p>
                <p className="font-ui text-ui text-muted">{color.hex}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section data-surface="dark" aria-labelledby="tipografia" className="px-gutter py-section-sm">
        <div className="mx-auto max-w-site">
          <h2 id="tipografia" className="text-h2">
            Tipografia
          </h2>
          <dl className="mt-10 grid gap-8">
            {TYPE_SCALE.map((item) => (
              <div key={item.label} className="grid gap-2">
                <dt className="font-ui text-eyebrow uppercase tracking-[0.3em] text-accent">
                  {item.label}
                </dt>
                <dd className={item.className}>{item.sample}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </main>
  );
}
