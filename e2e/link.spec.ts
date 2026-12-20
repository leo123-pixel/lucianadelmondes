import { expect, type Page, test } from "@playwright/test";
import { createBookingToken, hashBookingToken } from "../src/lib/booking/tokens";
import { formatLongDateTime, formatTime } from "../src/lib/booking/timezone";
import { bookWithLinks, env, serviceClient, testWhatsapp } from "./db";

type Dias = { days: { date: string; times: string[] }[] };

const INVALIDO = "Este link não é válido. Fale com a clínica pelo WhatsApp.";
const VENCIDO = "Este link não vale mais. Fale com a clínica pelo WhatsApp.";
const PRAZO =
  "Faltam menos de 24 horas para o seu horário. Para mudar ou cancelar, fale com a clínica pelo WhatsApp.";
const TOMADO = "Este horário acabou de ser reservado. Escolha outro, por favor.";
const TIPO = "avaliacao-auditiva";
const HORA = 60 * 60_000;

const link = (token: string) => `/agendamento/${token}`;

const rotuloDoDia = (date: string) =>
  new Intl.DateTimeFormat("pt-BR", {
    timeZone: "UTC",
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(new Date(`${date}T12:00:00Z`));

async function diasLivres(page: Page) {
  const resposta = await page.request.get(`/api/horarios?tipo=${TIPO}`);
  expect(resposta.status()).toBe(200);
  return ((await resposta.json()) as Dias).days;
}

/** Instantes livres a mais de 26 horas: fora do prazo de 24 horas para mudar. */
async function livresForaDoPrazo(page: Page) {
  const limite = Date.now() + 26 * HORA;
  return (await diasLivres(page))
    .flatMap((d) => d.times)
    .filter((t) => new Date(t).getTime() > limite);
}

async function agendar(page: Page, whatsapp: string) {
  return bookWithLinks({
    typeSlug: TIPO,
    modality: "presencial",
    instantes: await livresForaDoPrazo(page),
    whatsapp,
    name: "Fulana Sigilo",
    email: "sigilo@teste.local",
  });
}

async function limpar(whatsapps: string[]) {
  const db = serviceClient();
  const { data } = await db.from("patients").select("id").in("whatsapp", whatsapps);
  const ids = (data ?? []).map((p) => p.id);
  if (ids.length) {
    await db.from("appointments").delete().in("patient_id", ids);
    await db.from("patients").delete().in("id", ids);
  }
}

async function tokensDe(appointmentId: string) {
  const { data, error } = await serviceClient()
    .from("booking_tokens")
    .select("purpose, token_hash, used_at")
    .eq("appointment_id", appointmentId);
  if (error) throw error;
  return data;
}

async function inicioDe(appointmentId: string) {
  const { data, error } = await serviceClient()
    .from("appointments")
    .select("starts_at, status")
    .eq("id", appointmentId)
    .single();
  if (error) throw error;
  return { startsAt: new Date(data.starts_at).toISOString(), status: data.status };
}

const sortear = <T>(lista: T[]) => lista[Math.floor(Math.random() * lista.length)] as T;

/** Escolhe um dia e um horário ao acaso e devolve o instante, lido na API. */
async function escolherNovo(page: Page) {
  const dias = page.getByRole("group", { name: "Dias com horário livre" }).getByRole("button");
  await expect(dias.first()).toBeVisible();
  await sortear(await dias.all()).click();
  const grupo = page.getByRole("group", { name: /^Horários de / });
  const rotulo = ((await grupo.getAttribute("aria-label")) ?? "").replace("Horários de ", "");
  const hora = sortear(await grupo.getByRole("button").all());
  const texto = (await hora.textContent()) ?? "";
  await hora.click();
  for (const d of await diasLivres(page)) {
    if (rotuloDoDia(d.date) !== rotulo) continue;
    const t = d.times.find((x) => formatTime(x) === texto);
    if (t) return t;
  }
  throw new Error(`horário ${rotulo} ${texto} não está na API`);
}

const semAcao = async (page: Page) => {
  // Nenhuma ação sobre o horário: o único botão da página é o "Preferências de cookies" do
  // rodapé da moldura (E13, CK-01 AC 6), que não mexe no agendamento.
  await expect(page.getByRole("main").getByRole("button")).toHaveCount(0);
  await expect(page.getByRole("button")).toHaveText(["Preferências de cookies"]);
  await expect(page.getByRole("link", { name: "Falar no WhatsApp" })).toHaveAttribute(
    "href",
    /^https:\/\/wa\.me\//,
  );
};

test.describe("link", () => {
  test("link reschedule shows the appointment and free times", async ({ page }) => {
    const whatsapp = testWhatsapp();
    try {
      const agendado = await agendar(page, whatsapp);
      await page.goto(link(agendado.rescheduleToken));
      await expect(page.getByRole("heading", { level: 1, name: "Mudar o horário" })).toBeVisible();
      const atual = page.getByRole("region", { name: "Seu agendamento" });
      await expect(atual).toContainText("Avaliação auditiva");
      await expect(atual).toContainText("Presencial");
      await expect(atual).toContainText(formatLongDateTime(agendado.startsAt));

      const dias = await diasLivres(page);
      const botoes = page
        .getByRole("group", { name: "Dias com horário livre" })
        .getByRole("button");
      await expect(botoes).toHaveCount(dias.length);
      const primeiro = dias[0]!;
      await expect(
        page
          .getByRole("group", { name: `Horários de ${rotuloDoDia(primeiro.date)}` })
          .getByRole("button"),
      ).toHaveText(primeiro.times.map(formatTime));
      await expect(page.getByRole("button", { name: "Confirmar novo horário" })).toBeVisible();
    } finally {
      await limpar([whatsapp]);
    }
  });

  test("link reschedule moves the appointment and swaps the tokens", async ({ page }) => {
    const whatsapp = testWhatsapp();
    try {
      const agendado = await agendar(page, whatsapp);
      await page.goto(link(agendado.rescheduleToken));
      const novo = await escolherNovo(page);
      await page.getByRole("button", { name: "Confirmar novo horário" }).click();

      const titulo = page.getByRole("heading", { level: 2, name: "Horário alterado" });
      await expect(titulo).toBeVisible();
      await expect(titulo).toBeFocused();
      await expect(page.getByText(formatLongDateTime(novo))).toBeVisible();

      expect((await inicioDe(agendado.appointmentId)).startsAt).toBe(novo);
      const tokens = await tokensDe(agendado.appointmentId);
      expect(tokens).toHaveLength(4);
      const antigos = [agendado.rescheduleToken, agendado.cancelToken].map(hashBookingToken);
      for (const t of tokens) {
        if (antigos.includes(t.token_hash)) expect(t.used_at).not.toBeNull();
        else expect(t.used_at).toBeNull();
      }
      expect(
        tokens
          .filter((t) => !antigos.includes(t.token_hash))
          .map((t) => t.purpose)
          .sort(),
      ).toEqual(["cancel", "reschedule"]);

      // O link antigo deixou de valer.
      await page.goto(link(agendado.rescheduleToken));
      await expect(page.getByText(VENCIDO)).toBeVisible();
    } finally {
      await limpar([whatsapp]);
    }
  });

  test("link cancel shows the appointment and the cancel button", async ({ page }) => {
    const whatsapp = testWhatsapp();
    try {
      const agendado = await agendar(page, whatsapp);
      await page.goto(link(agendado.cancelToken));
      await expect(
        page.getByRole("heading", { level: 1, name: "Cancelar o agendamento" }),
      ).toBeVisible();
      const atual = page.getByRole("region", { name: "Seu agendamento" });
      await expect(atual).toContainText("Avaliação auditiva");
      await expect(atual).toContainText("Presencial");
      await expect(atual).toContainText(formatLongDateTime(agendado.startsAt));
      await expect(page.getByRole("button", { name: "Cancelar agendamento" })).toBeVisible();
      await expect(page.getByRole("group", { name: "Dias com horário livre" })).toHaveCount(0);
    } finally {
      await limpar([whatsapp]);
    }
  });

  test("link cancel cancels after sim cancelar", async ({ page }) => {
    const whatsapp = testWhatsapp();
    try {
      const agendado = await agendar(page, whatsapp);
      await page.goto(link(agendado.cancelToken));
      await page.getByRole("button", { name: "Cancelar agendamento" }).click();
      // Antes de "Sim, cancelar", nada muda no banco.
      expect((await inicioDe(agendado.appointmentId)).status).toBe("confirmado");
      await page.getByRole("button", { name: "Sim, cancelar" }).click();

      await expect(
        page.getByRole("heading", { level: 2, name: "Agendamento cancelado" }),
      ).toBeFocused();
      await expect(page.getByRole("link", { name: "Agendar outro horário" })).toHaveAttribute(
        "href",
        "/agendar",
      );
      expect((await inicioDe(agendado.appointmentId)).status).toBe("cancelado");
      const cancel = (await tokensDe(agendado.appointmentId)).find(
        (t) => t.token_hash === hashBookingToken(agendado.cancelToken),
      );
      expect(cancel?.used_at).not.toBeNull();
    } finally {
      await limpar([whatsapp]);
    }
  });

  test("link with a bad signature or unknown hash answers 404", async ({ page }) => {
    const whatsapp = testWhatsapp();
    try {
      const agendado = await agendar(page, whatsapp);
      const [valor, assinatura] = agendado.rescheduleToken.split(".");
      const trocada = `${assinatura!.slice(0, -1)}${assinatura!.endsWith("A") ? "B" : "A"}`;
      const casos = [
        `${valor}.${trocada}`, // assinatura errada
        createBookingToken(env("BOOKING_TOKEN_SECRET")).token, // assinado, mas sem linha
        "qualquer-coisa",
      ];
      for (const token of casos) {
        const resposta = await page.goto(link(token));
        expect(resposta?.status(), token).toBe(404);
        await expect(page.getByText(INVALIDO)).toBeVisible();
        await semAcao(page);
      }
    } finally {
      await limpar([whatsapp]);
    }
  });

  test("link expired used or cancelled says the link no longer works", async ({ page }) => {
    const vencido = testWhatsapp();
    const usado = testWhatsapp();
    const cancelado = testWhatsapp();
    try {
      const db = serviceClient();
      const a = await agendar(page, vencido);
      await db
        .from("booking_tokens")
        .update({ expires_at: new Date(Date.now() - HORA).toISOString() })
        .eq("token_hash", hashBookingToken(a.rescheduleToken));
      const b = await agendar(page, usado);
      await db
        .from("booking_tokens")
        .update({ used_at: new Date().toISOString() })
        .eq("token_hash", hashBookingToken(b.cancelToken));
      const c = await agendar(page, cancelado);
      await db.from("appointments").update({ status: "cancelado" }).eq("id", c.appointmentId);

      for (const token of [a.rescheduleToken, b.cancelToken, c.rescheduleToken, c.cancelToken]) {
        const resposta = await page.goto(link(token));
        expect(resposta?.status()).toBe(200);
        await expect(page.getByText(VENCIDO)).toBeVisible();
        await semAcao(page);
      }
    } finally {
      await limpar([vencido, usado, cancelado]);
    }
  });

  test("link under 24 hours offers no action", async ({ page }) => {
    const whatsapp = testWhatsapp();
    try {
      const agendado = await agendar(page, whatsapp);
      // Entre 2 e 11 horas daqui: antes da antecedência mínima (12 horas), onde o site não
      // agenda ninguém, e bem dentro das 24 horas. Outros testes em paralelo podem ter
      // ocupado o instante sorteado: tenta os seguintes, de 5 em 5 minutos.
      const primeiro =
        Math.ceil((Date.now() + 2 * HORA) / 60_000) * 60_000 +
        Math.floor(Math.random() * 4 * 60) * 60_000;
      let movido = false;
      for (let passo = 0; passo < 60 && !movido; passo++) {
        const inicio = new Date(primeiro + passo * 5 * 60_000);
        const { error } = await serviceClient()
          .from("appointments")
          .update({
            starts_at: inicio.toISOString(),
            ends_at: new Date(inicio.getTime() + 40 * 60_000).toISOString(),
          })
          .eq("id", agendado.appointmentId);
        if (error?.code === "23P01") continue; // appointments_no_overlap
        if (error) throw error;
        movido = true;
      }
      expect(movido, "nenhum horário livre entre 2 e 11 horas daqui").toBe(true);

      for (const token of [agendado.rescheduleToken, agendado.cancelToken]) {
        await page.goto(link(token));
        await expect(page.getByText(PRAZO)).toBeVisible();
        await semAcao(page);
      }
    } finally {
      await limpar([whatsapp]);
    }
  });

  test("link reschedule to a taken time keeps the old time", async ({ page }) => {
    const whatsapp = testWhatsapp();
    const outro = testWhatsapp();
    try {
      const agendado = await agendar(page, whatsapp);
      await page.goto(link(agendado.rescheduleToken));
      const novo = await escolherNovo(page);
      // Outra pessoa grava o mesmo horário antes da confirmação.
      await bookWithLinks({
        typeSlug: TIPO,
        modality: "presencial",
        instantes: [novo],
        whatsapp: outro,
      });
      await page.getByRole("button", { name: "Confirmar novo horário" }).click();

      // O anunciador de rotas do Next também tem role="alert": o aviso é o do texto.
      await expect(page.getByRole("alert").filter({ hasText: TOMADO })).toHaveText(
        `Atenção: ${TOMADO}`,
      );
      expect((await inicioDe(agendado.appointmentId)).startsAt).toBe(agendado.startsAt);
      for (const t of await tokensDe(agendado.appointmentId)) expect(t.used_at).toBeNull();
      await expect(page.getByRole("region", { name: "Seu agendamento" })).toContainText(
        formatLongDateTime(agendado.startsAt),
      );
      await expect(page.getByRole("button", { name: "Confirmar novo horário" })).toBeVisible();
    } finally {
      await limpar([whatsapp, outro]);
    }
  });

  test("link pages are noindex and show no patient data", async ({ page }) => {
    const whatsapp = testWhatsapp();
    try {
      const agendado = await agendar(page, whatsapp);
      const paginas = [
        link(agendado.rescheduleToken),
        link(agendado.cancelToken),
        link("qualquer-coisa"),
      ];
      for (const caminho of paginas) {
        await page.goto(caminho);
        await expect(page.locator('meta[name="robots"]').first()).toHaveAttribute(
          "content",
          /noindex/,
        );
        const html = await page.content();
        for (const dado of ["Fulana Sigilo", "sigilo@teste.local", whatsapp]) {
          expect(html, `${caminho} mostra ${dado}`).not.toContain(dado);
        }
      }
    } finally {
      await limpar([whatsapp]);
    }
  });
});
