// Roda uma vez quando o servidor sobe: sem uma variável obrigatória, o servidor não inicia.
export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { getServerEnv } = await import("./env");
    getServerEnv();
  }
}
