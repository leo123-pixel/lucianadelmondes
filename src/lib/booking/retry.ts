/**
 * Conflito de concorrência do Postgres: `40P01` (deadlock detected) e `40001`
 * (serialization failure). Com a trava da agenda (AD-046) não deveriam ocorrer; se ainda
 * ocorrerem, o paciente não vê o erro genérico (RC-03).
 */
const CONFLITO = new Set(["40P01", "40001"]);

export function isConcurrencyConflict(error: unknown): boolean {
  const code = (error as { code?: unknown } | null)?.code;
  return typeof code === "string" && CONFLITO.has(code);
}

/**
 * Chama `call`; num conflito de concorrência, chama de novo uma única vez. Se a segunda
 * também der conflito, devolve `{ status: "taken" }`, que o site traduz em "este horário
 * acabou de ser reservado" (AD-005). Qualquer outro erro sobe sem nova tentativa.
 */
export async function retryOnConflict<T>(call: () => Promise<T>): Promise<T | { status: "taken" }> {
  try {
    return await call();
  } catch (error) {
    if (!isConcurrencyConflict(error)) throw error;
  }
  try {
    return await call();
  } catch (error) {
    if (!isConcurrencyConflict(error)) throw error;
    console.warn("agenda: conflito de concorrência duas vezes, tratado como horário tomado", error);
    return { status: "taken" };
  }
}
