import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // 90: a logo oficial (AD-049); 75: o padrão das demais imagens.
  images: { qualities: [75, 90] },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async redirects() {
    return [
      // Link antigo das campanhas: 301 (e não 308) por compatibilidade com clientes antigos.
      { source: "/avaliacao-auditiva", destination: "/lp/avaliacao-auditiva", statusCode: 301 },
    ];
  },
};

export default nextConfig;
