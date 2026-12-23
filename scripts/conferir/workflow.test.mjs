// @vitest-environment node
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const workflow = readFileSync(".github/workflows/conferencia.yml", "utf8");
const comandos = JSON.parse(readFileSync("package.json", "utf8")).scripts;

describe("conferencia diaria", () => {
  it("runs once a day only with SITE_URL", () => {
    // Um horário só, com minuto e hora fixos, todos os dias.
    const horarios = [...workflow.matchAll(/^ *- cron: "([^"]+)"$/gm)].map((m) => m[1]);
    expect(horarios).toHaveLength(1);
    expect(horarios[0]).toMatch(/^\d{1,2} \d{1,2} \* \* \*$/);
    expect(workflow).not.toMatch(/^ {2}(push|pull_request)/m);

    // Um trabalho só, que não começa sem a variável.
    const trabalhos = workflow.slice(workflow.indexOf("\njobs:")).match(/^ {2}[\w-]+:$/gm);
    expect(trabalhos).toEqual(["  conferir:"]);
    expect(workflow).toMatch(/^ {4}if: vars\.SITE_URL != ''$/m);
    expect(workflow).toContain('run: pnpm lancamento:conferir "$SITE_URL"');
    expect(comandos["lancamento:conferir"]).toContain("scripts/lancamento-conferir.mjs");
  });
});
