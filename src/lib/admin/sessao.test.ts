import { describe, expect, it } from "vitest";
import { assinarSessao, criarSessao, lerSessao } from "./sessao";

const SEGREDO = "s".repeat(32);
const LOGIN = new Date("2026-12-19T12:00:00Z");
const depois = (base: Date, minutos: number) => new Date(base.getTime() + minutos * 60_000);

describe("sessao", () => {
  it("expires after two hours without activity", () => {
    const cookie = criarSessao(LOGIN, SEGREDO);
    expect(lerSessao(cookie, depois(LOGIN, 119), SEGREDO).estado).toBe("ok");
    expect(lerSessao(cookie, depois(LOGIN, 121), SEGREDO).estado).toBe("inativa");
  });

  it("expires twelve hours after the login even with activity", () => {
    let cookie = criarSessao(LOGIN, SEGREDO);
    // Uso a cada hora, sem nunca passar 2 horas parado.
    for (let hora = 1; hora <= 11; hora++) {
      const leitura = lerSessao(cookie, depois(LOGIN, hora * 60), SEGREDO);
      expect(leitura.estado).toBe("ok");
      cookie = leitura.renovada as string;
    }
    expect(lerSessao(cookie, depois(LOGIN, 11 * 60 + 59), SEGREDO).estado).toBe("ok");
    expect(lerSessao(cookie, depois(LOGIN, 12 * 60 + 1), SEGREDO).estado).toBe("longa");
  });

  it("renews the two hours on activity and keeps the start", () => {
    const cookie = criarSessao(LOGIN, SEGREDO);
    const leitura = lerSessao(cookie, depois(LOGIN, 100), SEGREDO);
    expect(leitura.estado).toBe("ok");
    // 3 h 10 min depois do login, mas só 1 h 30 min depois da última atividade: vale.
    expect(lerSessao(leitura.renovada, depois(LOGIN, 190), SEGREDO).estado).toBe("ok");
    // O início é o mesmo: a renovação não estende as 12 horas.
    expect(leitura.renovada).toBe(
      assinarSessao({ inicio: LOGIN.getTime(), ultimo: depois(LOGIN, 100).getTime() }, SEGREDO),
    );
  });

  it("treats a wrong signature or an unreadable value as invalid", () => {
    const cookie = criarSessao(LOGIN, SEGREDO);
    const agora = depois(LOGIN, 1);
    expect(lerSessao(cookie, agora, "o".repeat(32)).estado).toBe("invalida");
    const [corpo, assinatura] = cookie.split(".");
    const outroCorpo = Buffer.from(
      JSON.stringify({ inicio: agora.getTime(), ultimo: agora.getTime() }),
    ).toString("base64url");
    expect(lerSessao(`${outroCorpo}.${assinatura}`, agora, SEGREDO).estado).toBe("invalida");
    expect(lerSessao(`${corpo}`, agora, SEGREDO).estado).toBe("invalida");
    expect(lerSessao("lixo.lixo", agora, SEGREDO).estado).toBe("invalida");
    expect(lerSessao(undefined, agora, SEGREDO).estado).toBe("invalida");
    expect(lerSessao(cookie, agora, SEGREDO).estado).toBe("ok");
  });
});
