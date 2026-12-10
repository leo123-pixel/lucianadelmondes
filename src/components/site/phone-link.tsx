"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { Button, type ButtonVariant } from "@/components/ui/button";
import { phoneHref } from "@/content/site";
import { track } from "@/lib/analytics/track";

export type PhoneLine = "mobile" | "landline";

type PhoneLinkProps = {
  /** Número no formato de exibição, como em settings: "(67) 99127-2015". */
  phone: string;
  /** Qual linha é, para o evento (PG-13 AC2). */
  line: PhoneLine;
  /** Sem variante, um link de texto; com ela, o botão da marca. */
  variant?: ButtonVariant;
  className?: string;
  /** Rótulo; sem ele, o próprio número. */
  children?: ReactNode;
};

/** Telefone clicável em formato internacional (RF-12) que registra `phone_click`. */
export function PhoneLink({ phone, line, variant, className, children }: PhoneLinkProps) {
  const pathname = usePathname();
  const href = phoneHref(phone);
  const onClick = () => track("phone_click", { path: pathname, line });
  const label = children ?? phone;

  if (variant) {
    return (
      <Button href={href} variant={variant} className={className} onClick={onClick}>
        {label}
      </Button>
    );
  }
  return (
    <a href={href} className={className} onClick={onClick}>
      {label}
    </a>
  );
}
