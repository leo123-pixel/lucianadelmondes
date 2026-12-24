import { execFile, spawn } from "node:child_process";
import { promisify } from "node:util";
import { expect, test } from "@playwright/test";
import {
  agendar,
  ativosEntre,
  diaDoTeste,
  limpar,
  type Resultado,
  tipoAvaliacao,
  whatsappsDoTeste,
} from "./agenda";
import { serviceClient } from "./db";

/**
 * Prova da trava da agenda (AD-046) sem depender da sorte: outra conexão segura a trava, e
 * as chamadas param nela. Roda no projeto `agenda-trava`, depois de todos os outros testes:
 * enquanto a trava está presa, qualquer agendamento de outro teste esperaria e ocuparia as
 * conexões do PostgREST.
 */

const executar = promisify(execFile);
const BANCO =
  process.env.SUPABASE_DB_URL ?? "postgresql://postgres:postgres@127.0.0.1:54322/postgres";
const CHAVE = "hashtextextended('agenda:horarios', 0)";

/** Uma linha de resultado do psql, como o e2e de admin-senha já faz. */
async function sql(consulta: string) {
  const { stdout } = await executar("psql", [BANCO, "-Atc", consulta]);
  return stdout.trim();
}

/**
 * Outra conexão segura a trava da agenda até `soltar()`: quem chega depois espera por ela.
 * Assim a ordem das chamadas deixa de depender da sorte (achado F1 do Verifier).
 */
async function segurarTravaDaAgenda() {
  const psql = spawn("psql", [BANCO, "-At", "-v", "ON_ERROR_STOP=1"], {
    stdio: ["pipe", "pipe", "inherit"],
  });
  let saida = "";
  const presa = new Promise<void>((resolve, reject) => {
    psql.stdout.on("data", (parte: Buffer) => {
      saida += parte.toString();
      if (saida.includes("presa|")) resolve();
    });
    psql.on("exit", (codigo) => reject(new Error(`psql saiu antes da trava (${codigo})`)));
  });
  psql.stdin.write(`select 'presa', pg_advisory_lock(${CHAVE});\n`);
  await presa;
  const fim = new Promise<void>((resolve) => psql.on("exit", () => resolve()));
  return async function soltar() {
    if (psql.exitCode !== null) return;
    psql.stdin.end(`select pg_advisory_unlock(${CHAVE});\n`);
    await fim;
  };
}

/** Processos do PostgREST parados na trava da agenda, rodando a função dada. */
async function esperandoATrava(funcao: string) {
  const pids = await sql(
    `select string_agg(pid::text, ',') from pg_stat_activity
      where wait_event_type = 'Lock' and wait_event = 'advisory'
        and query like '%${funcao}%' and pid <> pg_backend_pid()`,
  );
  return pids ? pids.split(",") : [];
}

test.describe("agenda trava", () => {
  // C1 e C3 (RC-01 e RC-02, AC 1 e 3) sem depender da sorte, e C2 e C4 (AC 2 e 4) na ordem:
  // com a trava da agenda presa por outra conexão, um reagendamento e três agendamentos para
  // horários sobrepostos param nela antes de tocar paciente, agendamento ou token; soltando
  // a trava, um grava e os outros três recebem taken, sem 40P01.
  test("bookings and a reschedule wait for the agenda lock before any row and then exactly one saves", async ({}, testInfo) => {
    const tipoId = await tipoAvaliacao();
    const dia = diaDoTeste(2034, testInfo);
    const whatsapps = whatsappsDoTeste(3, testInfo, 4);
    const sufixo = `${Date.now()}-${Math.random()}`;
    const original = `${dia}T09:00:00.000Z`;
    let soltar: (() => Promise<void>) | undefined;
    const emAndamento: PromiseLike<unknown>[] = [];

    try {
      const gravado = await agendar(tipoId, original, whatsapps[0]!, `det-${sufixo}`);
      expect((gravado.data as Resultado).status).toBe("ok");

      soltar = await segurarTravaDaAgenda();
      let terminadas = 0;
      const marcar = <T>(p: PromiseLike<T>) =>
        Promise.resolve(p).then((r) => {
          terminadas++;
          return r;
        });
      const lista = [
        marcar(
          serviceClient().rpc("reschedule_appointment", {
            p_token_hash: `corrida-r-det-${sufixo}`,
            p_starts_at: `${dia}T13:10:00.000Z`,
            p_reschedule_hash: `corrida-r-det2-${sufixo}`,
            p_cancel_hash: `corrida-c-det2-${sufixo}`,
          }),
        ),
        ...[`${dia}T13:00:00.000Z`, `${dia}T13:15:00.000Z`, `${dia}T13:30:00.000Z`].map(
          (inicio, i) => marcar(agendar(tipoId, inicio, whatsapps[i + 1]!, `det-${i}-${sufixo}`)),
        ),
      ];
      emAndamento.push(...lista);
      const chamadas = Promise.all(lista);

      // As chamadas param na trava da agenda. O PostgREST manda os valores como parâmetro e
      // outros testes também agendam, então a conta é "pelo menos": 3 agendar e 1 reagendar.
      await expect
        .poll(
          async () =>
            (await esperandoATrava("book_appointment")).length >= 3 &&
            (await esperandoATrava("reschedule_appointment")).length >= 1,
          { intervals: [50, 100, 200] },
        )
        .toBe(true);
      expect(terminadas).toBe(0);

      // Quem está parado na trava não tocou paciente, agendamento nem token: a trava vem antes.
      const pids = [
        ...(await esperandoATrava("book_appointment")),
        ...(await esperandoATrava("reschedule_appointment")),
      ];
      expect(
        await sql(
          `select count(*) from pg_locks l join pg_class c on c.oid = l.relation
            where l.pid in (${pids.join(",")})
              and c.relname in ('patients', 'appointments', 'booking_tokens')`,
        ),
      ).toBe("0");
      expect(terminadas).toBe(0);

      await soltar();
      const resultados = await chamadas;
      for (const r of resultados) expect(r.error).toBeNull();
      const status = resultados.map((r) => (r.data as Resultado).status);
      expect(status.filter((s) => s === "ok")).toHaveLength(1);
      expect(status.filter((s) => s === "taken")).toHaveLength(3);
      expect(await ativosEntre(`${dia}T12:00:00Z`, `${dia}T15:00:00Z`)).toHaveLength(1);
    } finally {
      await soltar?.();
      // Nada grava depois da limpeza: espera as chamadas que ainda estiverem no ar.
      await Promise.allSettled(emAndamento);
      await limpar(whatsapps);
    }
  });
});
