import { NotFoundContent } from "@/components/site/not-found-content";
import { FloatingWhatsApp } from "@/components/site/site-shell";
import { DEFAULT_WHATSAPP_MESSAGE } from "@/content/whatsapp";

/**
 * 404 do segmento `[modelo]` (AP-03, AC 2), quando a página descobre que o modelo não
 * está ativo: o conteúdo do 404 do site e o WhatsApp com a mensagem padrão (o do layout
 * some nos caminhos de modelo, que desenham o seu).
 */
export default function ModeloNaoEncontrado() {
  return (
    <>
      <NotFoundContent />
      <FloatingWhatsApp message={DEFAULT_WHATSAPP_MESSAGE} />
    </>
  );
}
