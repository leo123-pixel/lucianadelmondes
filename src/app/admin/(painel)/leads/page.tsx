import type { Metadata } from "next";

export const metadata: Metadata = { title: "Leads" };

/** `/admin/leads` (AU-06, AC 6): só o título, à espera do E8 e do E9. */
export default function Leads() {
  return <h1 className="m-0 text-[2.5rem] leading-tight">Leads</h1>;
}
