type FlagSource = { ENABLE_DESIGN_SYSTEM?: string; NODE_ENV?: string };

/**
 * A página /design-system existe em desenvolvimento e onde ENABLE_DESIGN_SYSTEM=1
 * (o Playwright liga a flag). Em produção ela responde 404.
 * Lida no build: a página é pré-renderizada.
 */
export function isDesignSystemEnabled(env: FlagSource = process.env): boolean {
  const flag = env.ENABLE_DESIGN_SYSTEM?.trim().toLowerCase();
  if (flag === "1" || flag === "true") return true;
  if (flag === "0" || flag === "false") return false;
  return env.NODE_ENV === "development";
}
