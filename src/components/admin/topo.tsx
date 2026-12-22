import type { ReactNode } from "react";

/** O topo da captura 14: o rótulo curto, o título grande e o botão ao lado. */
export function Topo({ titulo, children }: { titulo: string; children?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4 lg:-mt-2">
      <div className="grid min-w-0">
        <p className="m-0 font-ui text-ui text-accent uppercase">Vitrine Beltone</p>
        <h1 className="m-0 font-body text-[2.875rem] leading-tight font-medium normal-case wrap-anywhere">
          {titulo}
        </h1>
      </div>
      {children}
    </div>
  );
}
