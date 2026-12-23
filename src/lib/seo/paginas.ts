/** Páginas públicas fixas do sitemap, na ordem da spec (SE-02, AC 1). */
export const PAGINAS_FIXAS = [
  "/",
  "/a-clinica",
  "/servicos",
  "/servicos/avaliacao-auditiva",
  "/servicos/adaptacao-de-aparelho-auditivo",
  "/servicos/manutencao-e-acompanhamento",
  "/servicos/tampoes-personalizados",
  "/aparelhos-auditivos",
  "/aparelhos-auditivos/apps-e-acessorios",
  "/duvidas",
  "/contato",
  "/privacidade",
  "/blog",
  "/agendar",
] as const;

/** Landings das campanhas: públicas, fora do sitemap e sempre com `noindex` (SE-02, AC 5). */
export const LANDINGS = ["/lp/avaliacao-auditiva", "/lp/aparelhos-auditivos"] as const;
