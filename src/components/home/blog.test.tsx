import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { PostRow } from "@/lib/blog/latest";
import { HomeBlog } from "./blog";

const post = (slug: string, day: number, status = "published"): PostRow => ({
  slug,
  title: `Título ${slug}`,
  excerpt: `Resumo ${slug}`,
  status,
  published_at: `2026-11-${String(day).padStart(2, "0")}T12:00:00Z`,
  reading_minutes: 5,
  category: { name: "Perda auditiva" },
});

describe("home blog", () => {
  it("renders nothing without posts", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(await HomeBlog({ fetcher: async () => [post("rascunho", 2, "draft")] })).toBeNull();
    expect(await HomeBlog({ fetcher: async () => [] })).toBeNull();
    expect(
      await HomeBlog({
        fetcher: async () => {
          throw new Error("offline");
        },
      }),
    ).toBeNull();
  });

  it("shows the three most recent with category reading time and the blog link", async () => {
    const rows = [post("a", 1), post("b", 20), post("c", 10), post("d", 15)];
    render((await HomeBlog({ fetcher: async () => rows }))!);
    const links = screen.getAllByRole("link").filter((a) => a.hasAttribute("data-post"));
    expect(links.map((a) => a.getAttribute("href"))).toEqual(["/blog/b", "/blog/d", "/blog/c"]);
    expect(screen.getAllByText("Perda auditiva · 5 min")).toHaveLength(3);
    expect(screen.getByRole("link", { name: /Ver todos os artigos/ })).toHaveAttribute(
      "href",
      "/blog",
    );
  });
});
