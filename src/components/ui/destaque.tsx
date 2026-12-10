import { cx } from "@/lib/cx";

/** Pílula ouro preenchida dos cartões em destaque, como na Home ("Em destaque"). */
export function Destaque({
  children = "Em destaque",
  className,
}: {
  children?: string;
  className?: string;
}) {
  return (
    <span
      data-destaque=""
      className={cx(
        "inline-flex items-center self-start rounded-pill bg-ouro px-3 py-1.5 font-ui text-[0.6875rem] tracking-[0.26em] text-grafite uppercase md:px-3.5 md:py-2 md:text-eyebrow md:tracking-[0.3em]",
        className,
      )}
    >
      {children}
    </span>
  );
}
