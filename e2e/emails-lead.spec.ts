import { expect, type Page, test } from "@playwright/test";
import { formatLongDateTime } from "../src/lib/booking/timezone";
import {
  clearRateLimits,
  deleteLeads,
  leadsByWhatsapp,
  modelBySlug,
  testIp,
  testWhatsapp,
} from "./db";
import { apagarBuscas, enderecoDosAvisos, esperar, ler, testWord } from "./mailpit";

const SLUG = "beltone-serene";
const CONFIRMACAO = "Recebemos seu contato. A Plenitude vai falar com você pelo WhatsApp.";

async function enviarLead(page: Page, caminho: string, name: string, whatsapp: string) {
  await page.goto(caminho);
  const form = page.locator('[data-lead="formulario"]');
  await form.getByLabel("Nome").fill(name);
  await form.getByLabel("WhatsApp").fill(whatsapp);
  await form.getByRole("checkbox").check();
  await form.getByRole("button", { name: "Quero conhecer este aparelho" }).click();
  await expect(page.getByRole("status")).toHaveText(CONFIRMACAO);
}

test.describe("emails lead", () => {
  test("emails lead from the model page sends the clinic notice", async ({ page }) => {
    const ip = testIp();
    await page.setExtraHTTPHeaders({ "x-forwarded-for": ip });
    const palavra = testWord();
    const name = `Carla ${palavra} Lima`;
    const whatsapp = testWhatsapp();
    const avisos = await enderecoDosAvisos();
    try {
      const modelo = await modelBySlug(SLUG);
      await enviarLead(
        page,
        `/aparelhos-auditivos/${SLUG}?utm_source=e2e&utm_campaign=avisos`,
        name,
        whatsapp,
      );
      const [lead] = await leadsByWhatsapp(whatsapp);
      expect(lead?.model_id).toBe(modelo.id);

      const [resumo] = await esperar(`to:${avisos} ${palavra}`, 1);
      const aviso = await ler(resumo!.ID);
      expect(aviso.To.map((t) => t.Address)).toEqual([avisos]);
      expect(aviso.Subject).toBe(`Novo interesse: ${modelo.name}`);
      expect(aviso.Text).toContain(`Nome: ${name}`);
      expect(aviso.Text).toContain(`WhatsApp: ${whatsapp}`);
      expect(aviso.Text).toContain(`Modelo: ${modelo.name}`);
      expect(aviso.Text).toContain(`Página: /aparelhos-auditivos/${SLUG}`);
      const utm = (aviso.Text.split("\n").find((l) => l.startsWith("UTM: ")) ?? "").trim();
      expect(utm.slice(5).split(", ").sort()).toEqual(["utm_campaign=avisos", "utm_source=e2e"]);
      expect(aviso.Text).toContain(`Data e horário: ${formatLongDateTime(lead!.created_at)}`);
    } finally {
      await deleteLeads([whatsapp]);
      await clearRateLimits(`lead:${ip}`);
      await apagarBuscas([`to:${avisos} ${palavra}`]);
    }
  });

  test("emails lead sent twice leaves one clinic notice", async ({ page }) => {
    const ip = testIp();
    await page.setExtraHTTPHeaders({ "x-forwarded-for": ip });
    const palavra = testWord();
    const name = `Carla ${palavra} Lima`;
    const whatsapp = testWhatsapp();
    const avisos = await enderecoDosAvisos();
    try {
      await enviarLead(page, `/aparelhos-auditivos/${SLUG}`, name, whatsapp);
      await esperar(`to:${avisos} ${palavra}`, 1);
      // O mesmo envio de novo: a mesma confirmação, nenhum lead nem aviso a mais.
      await enviarLead(page, `/aparelhos-auditivos/${SLUG}`, name, whatsapp);
      expect(await leadsByWhatsapp(whatsapp)).toHaveLength(1);
      await page.waitForTimeout(1500);
      const avisosAchados = await esperar(`to:${avisos} ${palavra}`, 1, 1000);
      expect(avisosAchados[0]!.Subject).toMatch(/^Novo interesse: /);
    } finally {
      await deleteLeads([whatsapp]);
      await clearRateLimits(`lead:${ip}`);
      await apagarBuscas([`to:${avisos} ${palavra}`]);
    }
  });
});
