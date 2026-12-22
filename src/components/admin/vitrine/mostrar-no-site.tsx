import { BotaoEnviar } from "../botao-enviar";
import { Selo } from "../cartao-tabela";
import { TEXTO } from "../estilos";

type Acao = (dados: FormData) => Promise<void>;

/** Se o modelo aparece no site, com o botão que muda isso (VL-02, AC 12 a 14). */
export function MostrarNoSite({ id, ativo, acao }: { id: string; ativo: boolean; acao: Acao }) {
  return (
    <section
      aria-label="No site"
      className="flex flex-wrap items-center justify-between gap-4 rounded-card border border-(--color-border) bg-(--color-surface-raised) p-5 lg:px-6"
    >
      <p className={`${TEXTO} flex flex-wrap items-center gap-3`}>
        <Selo tom={ativo ? "forte" : "neutro"}>{ativo ? "Ativo" : "Oculto"}</Selo>
        {ativo ? "O modelo aparece no site." : "O modelo não aparece no site."}
      </p>
      <form action={acao}>
        <input type="hidden" name="id" value={id} />
        <BotaoEnviar variant="outline">{ativo ? "Ocultar do site" : "Mostrar no site"}</BotaoEnviar>
      </form>
    </section>
  );
}
