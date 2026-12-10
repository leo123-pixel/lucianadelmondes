"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { NavItem } from "./mobile-menu";

/** Links do Header no desktop; marca a seção atual com aria-current. */
export function HeaderNav({ items }: { items: NavItem[] }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Principal" className="hidden items-center gap-[34px] lg:flex">
      {items.map((item) => {
        const current = pathname === item.href || pathname.startsWith(`${item.href}/`);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={current ? "page" : undefined}
            className="inline-flex min-h-11 min-w-11 items-center justify-center bg-linear-to-r from-ouro to-ouro bg-size-[0_1px] bg-bottom-left bg-no-repeat font-ui text-ui tracking-[0.18em] text-cinza-nevoa uppercase transition-[background-size,color] duration-300 hover:bg-size-[100%_1px] hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ouro aria-[current=page]:bg-size-[100%_1px] aria-[current=page]:text-accent"
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
