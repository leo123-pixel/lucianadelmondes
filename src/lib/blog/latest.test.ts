import { afterEach, describe, expect, it, vi } from "vitest";
import { getLatestPosts, type PostRow } from "./latest";

afterEach(() => {
  vi.restoreAllMocks();
});

const NOW = new Date("2026-12-10T15:00:00Z");

const post = (slug: string, published_at: string | null, status = "published"): PostRow => ({
  slug,
  title: `Título ${slug}`,
  excerpt: `Resumo ${slug}`,
  status,
  published_at,
  reading_minutes: 4,
  category: { name: "Perda auditiva" },
});

describe("latest posts", () => {
  it("returns the three most recent published", async () => {
    const rows = [
      post("antigo", "2026-10-01T12:00:00Z"),
      post("rascunho", "2026-12-09T12:00:00Z", "draft"),
      post("agendado", "2026-12-20T12:00:00Z", "scheduled"),
      post("futuro", "2026-12-11T12:00:00Z"),
      post("recente", "2026-12-08T12:00:00Z"),
      post("meio", "2026-11-15T12:00:00Z"),
      post("ontem", "2026-12-09T12:00:00Z"),
    ];
    const list = await getLatestPosts(3, async () => rows, NOW);
    expect(list.map((p) => p.slug)).toEqual(["ontem", "recente", "meio"]);
    expect(list[0]).toEqual({
      slug: "ontem",
      titulo: "Título ontem",
      resumo: "Resumo ontem",
      categoria: "Perda auditiva",
      minutos: 4,
      publicadoEm: "2026-12-09T12:00:00Z",
    });
  });

  it("returns an empty list when the database fails", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    await expect(
      getLatestPosts(3, async () => {
        throw new Error("relation posts does not exist");
      }),
    ).resolves.toEqual([]);
  });
});
