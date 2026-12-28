import { expect, type Page, test } from "@playwright/test";
import { formatLongDateTime, formatTime } from "../src/lib/booking/timezone";
import { serviceClient, testIp, testWhatsapp } from "./db";

type Dias = { days: { date: string; times: string[] }[] };

const TOMADO = "Este horário acabou de ser reservado. Escolha outro, por favor.";

/** Apaga pacientes e agendamentos de teste (os tokens vão junto com o agendamento). */
async function limpar(whatsapps: string[]) {
  const db = serviceClient();
  const { data } = await db.from("patients").select("id").in("whatsapp", whatsapps);
  const ids = (data ?? []).map((p) => p.id);
  if (ids.length) {
    await db.from("appointments").delete().in("patient_id", ids);
    await db.from("patients").delete().in("id", ids);
  }
}

async function enderecoDaClinica() {
  const { data, error } = await serviceClient().from("public_settings").select("*").single();
  if (error) throw error;
  const s = data;
  return `${s.address_street}, ${s.address_number}, ${s.address_district}, ${s.address_city}/${s.address_state}`;
}

/** A data por extenso no nome de um botão de dia ("ter 15, terça-feira, 15 de dezembro"). */
const dataDoDia = (nome: string) => nome.slice(nome.indexOf(", ") + 2);

const sortear = <T>(lista: T[]) => lista[Math.floor(Math.random() * lista.length)] as T;

/** Escolhe um dia e um horário ao acaso no passo 3 e devolve o instante e o texto. */
async function escolherHorario(page: Page) {
  const dias = page.getByRole("group", { name: "Dias com horário livre" }).getByRole("button");
  await expect(dias.first()).toBeVisible();
  const dia = sortear(await dias.all());
  await dia.click();
  const horarios = page.getByRole("group", { name: /^Horários de / }).getByRole("button");
  const hora = sortear(await horarios.all());
  const texto = (await hora.textContent()) ?? "";
  await hora.click();
  return { diaLabel: dataDoDia((await dia.getAttribute("aria-label")) ?? ""), hora: texto };
}

/** O instante de um horário mostrado, lido na API. */
async function instanteDe(page: Page, tipo: string, diaLabel: string, hora: string) {
  const corpo = (await (await page.request.get(`/api/horarios?tipo=${tipo}`)).json()) as Dias;
  for (const d of corpo.days) {
    const label = new Intl.DateTimeFormat("pt-BR", {
      timeZone: "UTC",
      weekday: "long",
      day: "numeric",
      month: "long",
    }).format(new Date(`${d.date}T12:00:00Z`));
    if (label !== diaLabel) continue;
    const t = d.times.find((x) => formatTime(x) === hora);
    if (t) return t;
  }
  throw new Error(`horário ${diaLabel} ${hora} não está na API`);
}

async function preencher(page: Page, whatsapp: string, email = "paciente@teste.local") {
  await page.getByRole("textbox", { name: "Nome" }).fill("Paciente E2E");
  await page.getByRole("textbox", { name: "WhatsApp" }).fill(whatsapp);
  await page.getByRole("textbox", { name: "E-mail" }).fill(email);
  await page.getByRole("checkbox", { name: "Li e aceito a Política de privacidade" }).check();
}

const passoAtual = (page: Page) =>
  page.getByRole("list", { name: "Passos do agendamento" }).locator('[aria-current="step"]');

/** Tab até o elemento em foco ter esse nome (aria-label ou texto). */
async function tabAte(page: Page, nome: string | RegExp) {
  for (let i = 0; i < 80; i++) {
    await page.keyboard.press("Tab");
    const atual = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement | null;
      return (
        el?.getAttribute("aria-label") ?? el?.closest("label")?.textContent ?? el?.textContent ?? ""
      );
    });
    if (typeof nome === "string" ? atual.trim() === nome : nome.test(atual)) return;
  }
  throw new Error(`o Tab não chegou a ${String(nome)}`);
}

/** Marca um atendimento de adaptação (só presencial) pelo fluxo, a partir de `caminho`. */
async function agendarAdaptacao(page: Page, caminho: string, whatsapp: string) {
  await page.goto(caminho);
  await page.getByRole("button", { name: "Continuar" }).click();
  await escolherHorario(page);
  await page.getByRole("button", { name: "Continuar" }).click();
  await preencher(page, whatsapp);
  await page.getByRole("button", { name: "Confirmar agendamento" }).click();
  await expect(
    page.getByRole("heading", { level: 2, name: "Agendamento confirmado" }),
  ).toBeVisible();
}

async function modeloDoAgendamento(whatsapp: string) {
  const db = serviceClient();
  const { data: paciente } = await db
    .from("patients")
    .select("id")
    .eq("whatsapp", whatsapp)
    .single();
  const { data } = await db
    .from("appointments")
    .select("interest_model_id")
    .eq("patient_id", paciente?.id ?? "")
    .single();
  return data?.interest_model_id;
}

test.describe("agendar modelo", () => {
  test.use({ extraHTTPHeaders: { "x-forwarded-for": testIp() } });

  test("agendar saves the active model from modelo and null for an inactive or unknown one", async ({
    page,
  }) => {
    const db = serviceClient();
    const { data: ativo } = await db
      .from("hearing_aid_models")
      .select("id, slug")
      .eq("is_active", true)
      .order("sort_order")
      .limit(1)
      .single();
    expect(ativo?.id).toBeTruthy();
    // Um modelo inativo só deste teste: desligar um do seed mexeria nos testes em paralelo.
    const inativo = `e2e-inativo-${Date.now()}`;
    const { error } = await db
      .from("hearing_aid_models")
      .insert({ name: "Modelo inativo E2E", slug: inativo, summary: "Teste", is_active: false });
    if (error) throw error;
    const [comAtivo, comInativo, comDesconhecido] = [
      testWhatsapp(),
      testWhatsapp(),
      testWhatsapp(),
    ];
    try {
      await agendarAdaptacao(page, `/agendar?tipo=adaptacao&modelo=${ativo?.slug}`, comAtivo);
      await agendarAdaptacao(page, `/agendar?tipo=adaptacao&modelo=${inativo}`, comInativo);
      await agendarAdaptacao(page, "/agendar?tipo=adaptacao&modelo=nao-existe", comDesconhecido);
      expect(await modeloDoAgendamento(comAtivo)).toBe(ativo?.id);
      expect(await modeloDoAgendamento(comInativo)).toBeNull();
      expect(await modeloDoAgendamento(comDesconhecido)).toBeNull();
    } finally {
      await limpar([comAtivo, comInativo, comDesconhecido]);
      await db.from("hearing_aid_models").delete().eq("slug", inativo);
    }
  });
});

test.describe("agendar", () => {
  // Um IP por teste: o limite de 5 envios por hora conta por IP, e o worker roda vários.
  test.beforeEach(async ({ page }) => {
    await page.setExtraHTTPHeaders({ "x-forwarded-for": testIp() });
  });

  test("agendar lists the online types with description and duration in order", async ({
    page,
  }) => {
    const { data: tipos, error } = await serviceClient()
      .from("appointment_types")
      .select("name, description, duration_minutes")
      .eq("is_active", true)
      .eq("bookable_online", true)
      .order("sort_order")
      .order("name");
    if (error) throw error;
    await page.goto("/agendar");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Escolha o melhor momento para você",
    );
    const opcoes = page.getByRole("radiogroup", { name: "Qual atendimento?" }).locator("label");
    await expect(opcoes).toHaveCount(tipos.length);
    for (const [i, t] of tipos.entries()) {
      const opcao = opcoes.nth(i);
      await expect(opcao).toContainText(t.name);
      await expect(opcao).toContainText(t.description ?? "");
      await expect(opcao).toContainText(`${t.duration_minutes} min`);
    }
    await expect(passoAtual(page)).toContainText("Atendimento");
  });

  // TA-04: nomes escritos aqui, não lidos do banco, para falhar com a tabela vazia.
  test("agendar offers exactly the four approved types in order", async ({ page }) => {
    await page.goto("/agendar");
    const opcoes = page.getByRole("radiogroup", { name: "Qual atendimento?" }).locator("label");
    await expect(opcoes).toContainText([
      "Avaliação auditiva",
      "Adaptação de aparelho",
      "Retorno e acompanhamento",
      "Tampão sob medida",
    ]);
    await expect(opcoes).toHaveCount(4);
  });

  test("agendar tipo param selects that type on step 1", async ({ page }) => {
    await page.goto("/agendar?tipo=retorno-e-ajuste");
    await expect(page.getByRole("radio", { name: /Retorno e acompanhamento/ })).toBeChecked();
    await expect(page.getByRole("radio", { checked: true })).toHaveCount(1);
  });

  test("agendar avaliacao asks presencial or teleconsulta", async ({ page }) => {
    const endereco = await enderecoDaClinica();
    await page.goto("/agendar?tipo=avaliacao-auditiva");
    await page.getByRole("button", { name: "Continuar" }).click();
    await expect(
      page.getByRole("heading", { level: 2, name: "Como prefere ser atendido?" }),
    ).toBeFocused();
    await expect(page.getByRole("radio", { name: /Presencial/ }).locator("xpath=..")).toContainText(
      endereco,
    );
    await expect(
      page.getByRole("radio", { name: /Teleconsulta/ }).locator("xpath=.."),
    ).toContainText("Por vídeo, de onde você estiver");
  });

  test("agendar presential only type skips to step 3 with step 2 done", async ({ page }) => {
    await page.goto("/agendar?tipo=adaptacao");
    await page.getByRole("button", { name: "Continuar" }).click();
    await expect(page.getByRole("heading", { level: 2, name: "Dia e horário" })).toBeFocused();
    await expect(passoAtual(page)).toContainText("Dia e horário");
    await expect(page.getByRole("listitem").filter({ hasText: "Modalidade" })).toContainText(
      "(feito)",
    );
  });

  test("agendar step 3 shows free days and campo grande times", async ({ page }) => {
    // Outro teste pode marcar um horário entre a leitura da API e a da tela: lê as duas de novo.
    await expect(async () => {
      const resposta = await page.request.get("/api/horarios?tipo=adaptacao");
      const corpo = (await resposta.json()) as Dias;
      const primeiro = corpo.days[0];
      if (!primeiro) throw new Error("sem horário livre na agenda local");
      await page.goto("/agendar?tipo=adaptacao");
      await page.getByRole("button", { name: "Continuar" }).click();
      const dias = page.getByRole("group", { name: "Dias com horário livre" }).getByRole("button");
      await expect(dias).toHaveCount(corpo.days.length, { timeout: 3000 });
      await expect(dias.first()).toHaveText(/^[A-ZÇÁ]{3} \d{1,2}$/);
      const horarios = page.getByRole("group", { name: /^Horários de / }).getByRole("button");
      await expect(horarios).toHaveText(
        primeiro.times.map((t) => formatTime(t)),
        { timeout: 3000 },
      );
    }).toPass({ timeout: 45_000 });
  });

  test("agendar step 4 asks name whatsapp email and consent linking privacidade", async ({
    page,
  }) => {
    await page.goto("/agendar?tipo=adaptacao");
    await page.getByRole("button", { name: "Continuar" }).click();
    await escolherHorario(page);
    await page.getByRole("button", { name: "Continuar" }).click();
    await expect(page.getByRole("heading", { level: 2, name: "Seus dados" })).toBeFocused();
    for (const nome of ["Nome", "WhatsApp", "E-mail"]) {
      await expect(page.getByRole("textbox", { name: nome })).toBeVisible();
    }
    await expect(
      page.getByRole("checkbox", { name: "Li e aceito a Política de privacidade" }),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Política de privacidade" }).first(),
    ).toHaveAttribute("href", "/privacidade");
  });

  for (const largura of [390, 1440]) {
    test(`agendar books a presential evaluation by keyboard and shows the confirmation at ${largura}`, async ({
      page,
    }) => {
      const whatsapp = testWhatsapp();
      const endereco = await enderecoDaClinica();
      await page.setViewportSize({ width: largura, height: 1000 });
      try {
        await page.goto("/agendar?tipo=avaliacao-auditiva");
        await tabAte(page, "Continuar");
        await page.keyboard.press("Enter");
        await expect(
          page.getByRole("heading", { level: 2, name: "Como prefere ser atendido?" }),
        ).toBeFocused();
        await page.keyboard.press("Tab");
        await page.keyboard.press("Space");
        await expect(page.getByRole("radio", { name: /Presencial/ })).toBeChecked();
        await tabAte(page, "Continuar");
        await page.keyboard.press("Enter");

        const dias = page
          .getByRole("group", { name: "Dias com horário livre" })
          .getByRole("button");
        await expect(dias.first()).toBeVisible();
        const diaNome = (await sortear(await dias.all()).getAttribute("aria-label")) ?? "";
        const diaLabel = dataDoDia(diaNome);
        await tabAte(page, diaNome);
        await page.keyboard.press("Enter");
        const horarios = page
          .getByRole("group", { name: `Horários de ${diaLabel}` })
          .getByRole("button");
        const hora = (await sortear(await horarios.all()).textContent()) ?? "";
        await tabAte(page, hora);
        await page.keyboard.press("Enter");
        await expect(page.getByRole("button", { name: hora, pressed: true })).toBeVisible();
        const instante = await instanteDe(page, "avaliacao-auditiva", diaLabel, hora);
        await tabAte(page, "Continuar");
        await page.keyboard.press("Enter");

        await expect(page.getByRole("heading", { level: 2, name: "Seus dados" })).toBeFocused();
        await page.keyboard.press("Tab");
        await page.keyboard.type("Paciente E2E");
        await page.keyboard.press("Tab");
        await page.keyboard.type(whatsapp);
        await page.keyboard.press("Tab");
        await page.keyboard.type("teclado@teste.local");
        await page.keyboard.press("Tab");
        await page.keyboard.press("Space");
        await tabAte(page, "Confirmar agendamento");
        await page.keyboard.press("Enter");

        const titulo = page.getByRole("heading", { level: 2, name: "Agendamento confirmado" });
        await expect(titulo).toBeFocused();
        const confirmacao = page.locator('[data-agendamento="confirmado"]');
        await expect(confirmacao).toContainText("Avaliação auditiva");
        await expect(confirmacao).toContainText("Presencial");
        await expect(confirmacao).toContainText(formatLongDateTime(instante));
        await expect(confirmacao).toContainText(endereco);
        await expect(confirmacao).toContainText(
          "Enviamos a confirmação para teclado@teste.local, com os links para reagendar ou cancelar.",
        );
        await expect(passoAtual(page)).toContainText("Confirmação");
      } finally {
        await limpar([whatsapp]);
      }
    });
  }

  test("agendar teleconsulta confirmation says the clinic sends the call link", async ({
    page,
  }) => {
    const whatsapp = testWhatsapp();
    try {
      await page.goto("/agendar?tipo=avaliacao-auditiva");
      await page.getByRole("button", { name: "Continuar" }).click();
      await page.getByRole("radio", { name: /Teleconsulta/ }).check();
      await page.getByRole("button", { name: "Continuar" }).click();
      await escolherHorario(page);
      await page.getByRole("button", { name: "Continuar" }).click();
      await preencher(page, whatsapp);
      await page.getByRole("button", { name: "Confirmar agendamento" }).click();
      const confirmacao = page.locator('[data-agendamento="confirmado"]');
      await expect(confirmacao).toContainText("Teleconsulta");
      await expect(confirmacao).toContainText(
        "Antes do horário, a clínica envia pelo WhatsApp o link da chamada.",
      );
      await expect(confirmacao).not.toContainText(await enderecoDaClinica());
    } finally {
      await limpar([whatsapp]);
    }
  });

  for (const largura of [390, 1440]) {
    test(`agendar every control has a 44 px target at ${largura}`, async ({ page }) => {
      const pequenos = async () =>
        page.evaluate(() => {
          const cartao = document
            .querySelector("[data-titulo-passo]")
            ?.closest("div.rounded-\\[28px\\]");
          if (!cartao) return ["sem cartão"];
          const alvos = cartao.querySelectorAll<HTMLElement>(
            'button, a[href], input:not([type="hidden"]):not([tabindex="-1"])',
          );
          return [...alvos]
            .filter((el) => {
              const r = el.getBoundingClientRect();
              return r.width > 0 && (r.width < 44 || r.height < 44);
            })
            .map((el) => el.outerHTML.slice(0, 80));
        });
      const whatsapp = testWhatsapp();
      await page.setViewportSize({ width: largura, height: 1000 });
      try {
        // Passos 1 a 5 e o aviso de passo sem escolha.
        await page.goto("/agendar?tipo=avaliacao-auditiva");
        expect(await pequenos()).toEqual([]);
        await page.getByRole("button", { name: "Continuar" }).click();
        expect(await pequenos()).toEqual([]);
        await page.getByRole("radio", { name: /Presencial/ }).check();
        await page.getByRole("button", { name: "Continuar" }).click();
        await escolherHorario(page);
        expect(await pequenos()).toEqual([]);
        await page.getByRole("button", { name: "Continuar" }).click();
        expect(await pequenos()).toEqual([]);
        await page.getByRole("button", { name: "Confirmar agendamento" }).click();
        await expect(page.locator('[aria-invalid="true"]').first()).toBeVisible();
        expect(await pequenos()).toEqual([]);
        await preencher(page, whatsapp);
        await page.getByRole("button", { name: "Confirmar agendamento" }).click();
        await expect(
          page.getByRole("heading", { level: 2, name: "Agendamento confirmado" }),
        ).toBeVisible();
        expect(await pequenos()).toEqual([]);

        // Passo 3 com a busca dos horários em erro e sem horário livre.
        for (const { resposta, tentar } of [
          { resposta: { status: 503, body: "{}" }, tentar: 1 },
          { resposta: { status: 200, body: '{"days":[]}' }, tentar: 0 },
        ]) {
          await page.route(/\/api\/horarios/, (route) =>
            route.fulfill({ ...resposta, contentType: "application/json" }),
          );
          await page.goto("/agendar?tipo=adaptacao");
          await page.getByRole("button", { name: "Continuar" }).click();
          await expect(page.getByRole("link", { name: "Falar no WhatsApp" })).toBeVisible();
          await expect(page.getByRole("button", { name: "Tentar de novo" })).toHaveCount(tentar);
          expect(await pequenos()).toEqual([]);
          await page.unroute(/\/api\/horarios/);
        }
      } finally {
        await limpar([whatsapp]);
      }
    });
  }

  test("agendar saves the booking with source utm and consent", async ({ page }) => {
    const whatsapp = testWhatsapp();
    try {
      await page.goto("/agendar?tipo=adaptacao&utm_source=google&utm_campaign=agenda&gclid=abc");
      await page.getByRole("button", { name: "Continuar" }).click();
      const { diaLabel, hora } = await escolherHorario(page);
      const instante = await instanteDe(page, "adaptacao", diaLabel, hora);
      await page.getByRole("button", { name: "Continuar" }).click();
      await preencher(page, whatsapp, "gravado@teste.local");
      await page.getByRole("button", { name: "Confirmar agendamento" }).click();
      await expect(
        page.getByRole("heading", { level: 2, name: "Agendamento confirmado" }),
      ).toBeVisible();

      const db = serviceClient();
      const { data: paciente } = await db
        .from("patients")
        .select("id, name, email, consent_at, consent_version")
        .eq("whatsapp", whatsapp)
        .single();
      expect(paciente?.name).toBe("Paciente E2E");
      expect(paciente?.email).toBe("gravado@teste.local");
      expect(paciente?.consent_at).toBeTruthy();
      expect(paciente?.consent_version).toBeTruthy();
      const { data: agendamentos } = await db
        .from("appointments")
        .select("id, starts_at, ends_at, status, modality, source, utm, appointment_types(slug)")
        .eq("patient_id", paciente?.id ?? "");
      expect(agendamentos).toHaveLength(1);
      const a = agendamentos?.[0];
      expect(new Date(a?.starts_at ?? "").toISOString()).toBe(instante);
      const { data: tipo } = await db
        .from("appointment_types")
        .select("duration_minutes, buffer_minutes")
        .eq("slug", "adaptacao")
        .single();
      const minutos = (tipo?.duration_minutes ?? 0) + (tipo?.buffer_minutes ?? 0);
      expect(minutos).toBeGreaterThan(0);
      expect(new Date(a?.ends_at ?? "").toISOString()).toBe(
        new Date(new Date(instante).getTime() + minutos * 60_000).toISOString(),
      );
      expect(a?.status).toBe("confirmado");
      expect(a?.modality).toBe("presencial");
      expect(a?.source).toBe("agendar");
      expect(a?.utm).toEqual({ utm_source: "google", utm_campaign: "agenda" });
      expect(a?.appointment_types?.slug).toBe("adaptacao");
      const { data: tokens } = await db
        .from("booking_tokens")
        .select("purpose")
        .eq("appointment_id", a?.id ?? "");
      expect((tokens ?? []).map((t) => t.purpose).sort()).toEqual(["cancel", "reschedule"]);
    } finally {
      await limpar([whatsapp]);
    }
  });

  test("agendar invalid data saves nothing and keeps what was typed", async ({ page }) => {
    const whatsapp = testWhatsapp();
    await page.goto("/agendar?tipo=adaptacao");
    await page.getByRole("button", { name: "Continuar" }).click();
    await escolherHorario(page);
    await page.getByRole("button", { name: "Continuar" }).click();
    await page.getByRole("textbox", { name: "Nome" }).fill("Paciente E2E");
    await page.getByRole("textbox", { name: "WhatsApp" }).fill(whatsapp);
    await page.getByRole("textbox", { name: "E-mail" }).fill("sem-arroba");
    await page.getByRole("button", { name: "Confirmar agendamento" }).click();
    await expect(page.getByRole("textbox", { name: "E-mail" })).toHaveAccessibleDescription(
      "Atenção: Informe um e-mail válido, para receber a confirmação.",
    );
    await expect(page.getByRole("checkbox")).toHaveAccessibleDescription(
      "Atenção: Para agendar, aceite a política de privacidade.",
    );
    await expect(page.getByRole("textbox", { name: "Nome" })).toHaveValue("Paciente E2E");
    await expect(page.getByRole("textbox", { name: "WhatsApp" })).toHaveValue(whatsapp);
    await expect(page.getByRole("textbox", { name: "E-mail" })).toHaveValue("sem-arroba");
    const { count } = await serviceClient()
      .from("patients")
      .select("id", { count: "exact", head: true })
      .eq("whatsapp", whatsapp);
    expect(count).toBe(0);
  });

  test("agendar taken time returns to step 3 with new times and keeps the data", async ({
    page,
  }) => {
    const whatsapp = testWhatsapp();
    const outro = testWhatsapp();
    try {
      await page.goto("/agendar?tipo=adaptacao");
      await page.getByRole("button", { name: "Continuar" }).click();
      const { diaLabel, hora } = await escolherHorario(page);
      const instante = await instanteDe(page, "adaptacao", diaLabel, hora);
      await page.getByRole("button", { name: "Continuar" }).click();
      await preencher(page, whatsapp);

      // Outra pessoa grava o mesmo horário antes da confirmação.
      const db = serviceClient();
      const { data: tipo } = await db
        .from("appointment_types")
        .select("id")
        .eq("slug", "adaptacao")
        .single();
      const marca = `${Date.now()}${Math.random()}`;
      const { data: gravado, error } = await db.rpc("book_appointment", {
        p_type_id: tipo?.id ?? "",
        p_modality: "presencial",
        p_starts_at: instante,
        p_name: "Outra pessoa",
        p_whatsapp: outro,
        p_email: "outra@teste.local",
        p_consent_at: new Date().toISOString(),
        p_consent_version: "e2e",
        p_interest_model_id: null as unknown as string,
        p_source: "agendar",
        p_utm: {},
        p_reschedule_hash: `tomado-r-${marca}`,
        p_cancel_hash: `tomado-c-${marca}`,
      });
      if (error) throw error;
      expect((gravado as { status: string }).status).toBe("ok");

      await page.getByRole("button", { name: "Confirmar agendamento" }).click();
      await expect(page.getByRole("heading", { level: 2, name: "Dia e horário" })).toBeFocused();
      // O anunciador de rotas do Next também tem role="alert": o aviso é o do texto.
      await expect(page.getByRole("alert").filter({ hasText: TOMADO })).toHaveText(
        `Atenção: ${TOMADO}`,
      );
      await page.getByRole("button", { name: diaLabel }).click();
      const horarios = page.getByRole("group", { name: `Horários de ${diaLabel}` });
      if (await horarios.count())
        await expect(horarios.getByRole("button", { name: hora })).toHaveCount(0);

      await escolherHorario(page);
      await page.getByRole("button", { name: "Continuar" }).click();
      await expect(page.getByRole("textbox", { name: "Nome" })).toHaveValue("Paciente E2E");
      await expect(page.getByRole("textbox", { name: "WhatsApp" })).toHaveValue(whatsapp);
      await expect(page.getByRole("textbox", { name: "E-mail" })).toHaveValue(
        "paciente@teste.local",
      );
      await expect(page.getByRole("checkbox")).toBeChecked();
      const { count } = await db
        .from("patients")
        .select("id", { count: "exact", head: true })
        .eq("whatsapp", whatsapp);
      expect(count).toBe(0);
    } finally {
      await limpar([whatsapp, outro]);
    }
  });

  test.describe("in tokyo", () => {
    test.use({ timezoneId: "Asia/Tokyo" });

    test("agendar shows campo grande times in a tokyo browser", async ({ page }) => {
      const corpo = (await (await page.request.get("/api/horarios?tipo=adaptacao")).json()) as Dias;
      const primeiro = corpo.days[0];
      if (!primeiro) throw new Error("sem horário livre na agenda local");
      await page.goto("/agendar?tipo=adaptacao");
      expect(await page.evaluate(() => Intl.DateTimeFormat().resolvedOptions().timeZone)).toBe(
        "Asia/Tokyo",
      );
      await page.getByRole("button", { name: "Continuar" }).click();
      const horarios = page.getByRole("group", { name: /^Horários de / }).getByRole("button");
      // Os horários da clínica, das 08:00 às 18:00 de Campo Grande, não os de Tóquio.
      await expect(horarios).toHaveText(primeiro.times.map((t) => formatTime(t)));
      for (const texto of await horarios.allTextContents()) {
        expect(Number(texto.slice(0, 2))).toBeGreaterThanOrEqual(8);
        expect(Number(texto.slice(0, 2))).toBeLessThan(18);
      }
    });
  });

  test.describe("without javascript", () => {
    test.use({ javaScriptEnabled: false });

    test("agendar without javascript shows the types and the whatsapp line", async ({ page }) => {
      await page.goto("/agendar");
      await expect(page.getByRole("radio", { name: /Avaliação auditiva/ })).toBeAttached();
      await expect(
        page.getByText("Para agendar, ative o JavaScript ou fale com a clínica pelo WhatsApp."),
      ).toBeVisible();
      await expect(page.getByRole("link", { name: "Falar no WhatsApp" })).toHaveAttribute(
        "href",
        /^https:\/\/wa\.me\/\d+/,
      );
    });
  });
});
