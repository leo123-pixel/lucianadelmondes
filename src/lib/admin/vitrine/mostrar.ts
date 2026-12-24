/** O código do aviso que a edição mostra depois de mostrar ou ocultar. */
export type ResultadoMostrar = "visivel" | "oculto" | "sem-foto" | "falha";

export type DepsMostrar = {
  /** Grava `is_active`; `false` quando o banco recusa um modelo sem foto. */
  ativar(id: string, ativo: boolean): Promise<boolean>;
};

async function mudar(id: string, ativo: boolean, deps: DepsMostrar): Promise<ResultadoMostrar> {
  try {
    if (!(await deps.ativar(id, ativo))) return "sem-foto";
    return ativo ? "visivel" : "oculto";
  } catch (error) {
    console.error("vitrine: modelo não mudou", error);
    return "falha";
  }
}

/** "Mostrar no site" (VL-02, AC 12 e 13). O destaque não muda (AC 15). */
export const mostrarModelo = (id: string, deps: DepsMostrar) => mudar(id, true, deps);

/** "Ocultar do site" (VL-02, AC 14 e 15). */
export const ocultarModelo = (id: string, deps: DepsMostrar) => mudar(id, false, deps);
