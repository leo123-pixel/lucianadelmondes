"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore, type KeyboardEvent } from "react";
import { externalLinkProps, isExternalHref } from "@/content/agendamento";
import { cx } from "@/lib/cx";

export type NavItem = { href: string; label: string };

type MobileMenuProps = {
  items: NavItem[];
  cta: NavItem;
  className?: string;
};

const noopSubscribe = () => () => {};

const FOCUSABLE = 'summary, a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Menu abaixo de 1024 px, aberto logo abaixo do Header (que é sticky e posicionado).
 * Sem JavaScript é um <details> comum. Com JavaScript vira um
 * diálogo: o foco fica preso entre o botão e os links, Esc fecha e o foco volta ao botão.
 */
export function MobileMenu({ items, cta, className }: MobileMenuProps) {
  const hydrated = useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
  const [open, setOpen] = useState(false);
  const detailsRef = useRef<HTMLDetailsElement>(null);
  const summaryRef = useRef<HTMLElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    panelRef.current?.querySelector<HTMLElement>("a[href]")?.focus();
    const root = document.documentElement;
    root.style.overflow = "hidden";
    return () => {
      root.style.overflow = "";
    };
  }, [open]);

  function close() {
    setOpen(false);
    summaryRef.current?.focus();
  }

  function onKeyDown(event: KeyboardEvent<HTMLDetailsElement>) {
    if (!open) return;
    if (event.key === "Escape") {
      event.preventDefault();
      close();
      return;
    }
    if (event.key !== "Tab" || !detailsRef.current) return;
    const focusable = [...detailsRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)];
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  const label = open ? "Fechar menu" : "Abrir menu";

  return (
    <details
      ref={detailsRef}
      open={hydrated ? open : undefined}
      onKeyDown={onKeyDown}
      className={cx("group/menu", className)}
      data-mobile-menu=""
    >
      <summary
        ref={summaryRef}
        aria-label={label}
        aria-expanded={hydrated ? open : undefined}
        onClick={(event) => {
          if (!hydrated) return;
          event.preventDefault();
          if (open) close();
          else setOpen(true);
        }}
        className="flex size-11 cursor-pointer list-none items-center justify-center rounded-full border border-ouro/50 text-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ouro [&::-webkit-details-marker]:hidden"
      >
        <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
          {open ? (
            <path d="M4 4l12 12M16 4L4 16" stroke="currentColor" strokeWidth="1.5" />
          ) : (
            <path d="M3 6h14M3 10h14M3 14h14" stroke="currentColor" strokeWidth="1.5" />
          )}
        </svg>
      </summary>

      <div
        ref={panelRef}
        role={hydrated && open ? "dialog" : undefined}
        aria-modal={hydrated && open ? true : undefined}
        aria-label={hydrated && open ? "Menu" : undefined}
        hidden={hydrated ? !open : undefined}
        data-surface="dark"
        className="absolute inset-x-0 top-full z-40 h-[100dvh] overflow-y-auto border-t border-ouro/20 px-gutter py-10"
      >
        <nav aria-label="Principal, celular">
          <ul className="grid gap-2">
            {items.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="flex min-h-12 items-center font-display text-[1.625rem] tracking-[0.04em] uppercase hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ouro"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          <Link
            href={cta.href}
            {...externalLinkProps(cta.href)}
            prefetch={isExternalHref(cta.href) ? false : null}
            onClick={() => setOpen(false)}
            className="mt-10 inline-flex min-h-[54px] w-full items-center justify-center rounded-pill bg-ouro px-[30px] font-ui text-ui font-medium tracking-[0.2em] text-grafite uppercase focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ouro"
          >
            {cta.label}
          </Link>
        </nav>
      </div>
    </details>
  );
}
