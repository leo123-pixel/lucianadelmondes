import { defineConfig } from "@playwright/test";

const port = Number(process.env.VELOCIDADE_PORT ?? 3200);
const baseURL = `http://localhost:${port}`;

/**
 * Velocidade das páginas e endereço provisório (E14, LN-01 e LN-02). O build é o de produção,
 * publicado no endereço provisório: o domínio oficial de teste fica vazio de propósito.
 */
export default defineConfig({
  testDir: "./velocidade",
  testMatch: /\.spec\.ts$/,
  globalSetup: "./velocidade/medir.ts",
  forbidOnly: !!process.env.CI,
  workers: 1,
  reporter: "list",
  use: { baseURL, trace: "off" },
  webServer: {
    command: `pnpm build && pnpm start --port ${port}`,
    url: baseURL,
    reuseExistingServer: false,
    timeout: 240_000,
    env: {
      VERCEL_ENV: "production",
      NEXT_PUBLIC_SITE_URL: "https://lucianadelmondes.vercel.app",
      DOMINIO_OFICIAL_DE_TESTE: "",
    },
  },
});
