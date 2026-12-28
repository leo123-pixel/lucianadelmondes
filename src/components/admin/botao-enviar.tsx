"use client";

import { useFormStatus } from "react-dom";
import { Button } from "@/components/ui/button";

/** O envio desligado enquanto a gravação corre: o segundo clique não manda de novo. */
export function BotaoEnviar({
  children,
  variant = "primary",
}: {
  children: string;
  variant?: "primary" | "outline";
}) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" variant={variant} disabled={pending} className="justify-self-start">
      {children}
    </Button>
  );
}
