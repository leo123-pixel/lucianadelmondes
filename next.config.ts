import type { NextConfig } from "next";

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
    // A foto de até 4 MB e o resto do formulário, abaixo dos 4,5 MB que a Vercel aceita.
    serverActions: { bodySizeLimit: "4.4mb" },
  },
  async redirects() {
    return [
      // Link antigo das campanhas: 301 (e não 308) por compatibilidade com clientes antigos.
      { source: "/avaliacao-auditiva", destination: "/lp/avaliacao-auditiva", statusCode: 301 },
    ];
  },
};

export default nextConfig;
