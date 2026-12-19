import type { Metadata } from "next";

export const metadata: Metadata = { title: "Agenda" };

/** `/admin/agenda` (AU-06, AC 6): só o título, à espera do E8 e do E9. */
export default function Agenda() {
  return <h1 className="m-0 text-[2.5rem] leading-tight">Agenda</h1>;
}
