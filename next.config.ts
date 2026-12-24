import type { NextConfig } from "next";
import { LIMITE_DO_ENVIO } from "./src/lib/admin/vitrine/limite";

/** O Storage do Supabase configurado: só as fotos da vitrine que o painel enviou (E9). */
const supabase = process.env.NEXT_PUBLIC_SUPABASE_URL
  ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL)
  : null;

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  images: {
    remotePatterns: supabase
      ? [new URL("/storage/v1/object/public/media/vitrine/**", supabase.origin)]
      : [],
    // O Next recusa imagem de endereço local: só libera com o Supabase da própria máquina.
    dangerouslyAllowLocalIP: ["127.0.0.1", "localhost"].includes(supabase?.hostname ?? ""),
  },
  experimental: {
    serverActions: { bodySizeLimit: LIMITE_DO_ENVIO },
  },
  async redirects() {
    return [
      // Link antigo das campanhas: 301 (e não 308) por compatibilidade com clientes antigos.
      { source: "/avaliacao-auditiva", destination: "/lp/avaliacao-auditiva", statusCode: 301 },
    ];
  },
};

export default nextConfig;
