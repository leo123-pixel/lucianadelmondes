"use client";

import type { ReactNode } from "react";
import { Button, type ButtonVariant } from "@/components/ui/button";
import { phoneHref } from "@/content/site";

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

/**
 * Telefone clicável em formato internacional (RF-12). O `phone_click` sai do ouvinte único de
 * `Medicao` (E13), com a linha tirada do número.
 */
export function PhoneLink({ phone, line, variant, className, children }: PhoneLinkProps) {
  const href = phoneHref(phone);
  const label = children ?? phone;

  if (variant) {
    return (
      <Button href={href} variant={variant} className={className} data-line={line}>
        {label}
      </Button>
    );
  }
  return (
    <a href={href} className={className} data-line={line}>
      {label}
    </a>
  );
}
