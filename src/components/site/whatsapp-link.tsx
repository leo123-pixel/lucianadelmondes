import { Button, type ButtonProps } from "@/components/ui/button";
import { whatsappHref } from "@/content/whatsapp";
import { ComSettings } from "./com-settings";

type WhatsAppLinkProps = Omit<Extract<ButtonProps, { href: string }>, "href" | "target" | "rel"> & {
  /** Mensagem pré-preenchida (content/whatsapp.ts). */
  message: string;
};

/**
 * Botão de WhatsApp dentro de uma página, com o número de `settings`, como o botão
 * flutuante: quando a clínica trocar o número, todos mudam juntos.
 */
export function WhatsAppLink({ message, ...props }: WhatsAppLinkProps) {
  return (
    <ComSettings>
      {(s) => (
        <Button
          {...props}
          href={whatsappHref(s.whatsapp, message)}
          target="_blank"
          rel="noopener noreferrer"
        />
      )}
    </ComSettings>
  );
}
