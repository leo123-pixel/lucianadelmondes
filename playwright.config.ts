import { defineConfig, devices } from "@playwright/test";

const port = Number(process.env.E2E_PORT ?? 3100);
const baseURL = `http://localhost:${port}`;

/**
 * Os testes começam com a escolha de cookies "Só os necessários" já guardada, para o aviso
 * (E13, CK-01) não mudar o que cada página testa. A data é a de agora, gerada a cada
 * execução: uma data fixa venceria em 12 meses e o aviso voltaria. Os testes do aviso e da
 * medição usam um navegador limpo (`test.use({ storageState: SEM_ESCOLHA })`).
 */
const ESTADO_CONSENTIDO = {
  cookies: [],
  origins: [
    {
      origin: baseURL,
      localStorage: [
        {
          name: "plenitude.cookies",
          value: JSON.stringify({
            versao: 1,
            estatistica: false,
            marketing: false,
            data: new Date().toISOString(),
          }),
        },
      ],
    },
  ],
};

export default defineConfig({
  testDir: "./e2e",
  // Os `*.test.ts` da pasta são do Vitest.
  testMatch: /\.spec\.ts$/,
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL,
    trace: "off",
    storageState: ESTADO_CONSENTIDO,
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
      testIgnore: /(settings|admin-agenda-regras|admin-vitrine|agenda-trava)\.spec\.ts/,
    },
    // Testes que alteram a linha única de settings rodam depois de todos os outros, para
    // não trocar dados da clínica que as demais páginas conferem em paralelo.
    {
      name: "settings",
      use: { ...devices["Desktop Chrome"] },
      testMatch: /settings\.spec\.ts/,
      dependencies: ["chromium"],
    },
    // Disponibilidade e bloqueios (E8) mudam os horários do site inteiro: um arquivo só, em
    // série, depois de todos os outros.
    {
      name: "agenda-regras",
      use: { ...devices["Desktop Chrome"] },
      testMatch: /admin-agenda-regras\.spec\.ts/,
      dependencies: ["settings"],
    },
    // O cadastro (E9) muda a vitrine e a Home que os outros testes conferem: depois de todos.
    {
      name: "vitrine-admin",
      use: { ...devices["Desktop Chrome"] },
      testMatch: /admin-vitrine\.spec\.ts/,
      dependencies: ["agenda-regras"],
    },
    // A prova da trava da agenda (E5b) segura a trava por uma conexão própria: roda depois
    // dos outros, para nenhum agendamento de outro teste ficar esperando por ela.
    {
      name: "agenda-trava",
      use: { ...devices["Desktop Chrome"] },
      testMatch: /agenda-trava\.spec\.ts/,
      dependencies: ["vitrine-admin"],
    },
  ],
  webServer: {
    command: `pnpm build && pnpm start --port ${port}`,
    url: baseURL,
    reuseExistingServer: !process.env.CI,
    timeout: 240_000,
    // A página /design-system é lida no build: a flag precisa estar ligada para o build do e2e.
    // `VERCEL_ENV=production`: o e2e vê o site como em produção, com robots e indexação (E13).
    // Códigos de teste das ferramentas (E13): os scripts e os envios são interceptados nos
    // testes (e2e/medicao.spec.ts); nada sai para o Google nem para o Meta.
    env: {
      ENABLE_DESIGN_SYSTEM: "1",
      VERCEL_ENV: "production",
      // O servidor local conta como o domínio oficial (E14, AD-051); só vale para `localhost`.
      DOMINIO_OFICIAL_DE_TESTE: baseURL,
      NEXT_PUBLIC_GA4_ID: "G-TESTE00000",
      NEXT_PUBLIC_META_PIXEL_ID: "000000000000000",
      NEXT_PUBLIC_GOOGLE_ADS_ID: "AW-000000000",
      NEXT_PUBLIC_GOOGLE_ADS_LABEL_BOOKING_COMPLETED: "rotuloTesteAgenda",
    },
  },
});
