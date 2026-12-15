// @vitest-environment node
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

describe("config vercel", () => {
  it("schedules the reminder cron at 14 UTC", () => {
    const config = JSON.parse(readFileSync(join(process.cwd(), "vercel.json"), "utf8")) as {
      crons?: { path: string; schedule: string }[];
      git?: { deploymentEnabled?: { main?: boolean } };
    };
    // 14:00 UTC é 10:00 em Campo Grande (UTC-4, sem horário de verão).
    expect(config.crons).toEqual([{ path: "/api/cron/lembretes", schedule: "0 14 * * *" }]);
    expect(config.git?.deploymentEnabled?.main).toBe(false);
  });
});
