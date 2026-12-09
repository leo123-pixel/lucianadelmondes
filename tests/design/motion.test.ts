// @vitest-environment node
import { readFileSync } from "node:fs";
import path from "node:path";
import postcss, { type AtRule, type Container, type Rule } from "postcss";
import { describe, expect, it } from "vitest";

const root = postcss.parse(
  readFileSync(path.resolve(__dirname, "../../src/styles/motion.css"), "utf8"),
);

function ancestors(rule: Rule) {
  const chain: AtRule[] = [];
  let parent: Container | undefined = rule.parent as Container | undefined;
  while (parent && parent.type !== "root") {
    if (parent.type === "atrule") chain.push(parent as AtRule);
    parent = parent.parent as Container | undefined;
  }
  return chain;
}

describe("motion", () => {
  it("reveal styles only inside the supports block", () => {
    const revealRules: Rule[] = [];
    root.walkRules((rule) => {
      if (rule.selectors.some((selector) => /\.reveal\b/.test(selector))) revealRules.push(rule);
    });
    expect(revealRules.length).toBeGreaterThan(0);

    for (const rule of revealRules) {
      const chain = ancestors(rule);
      expect(
        chain.some(
          (at) => at.name === "supports" && /animation-timeline:\s*view\(\)/.test(at.params),
        ),
        rule.selector,
      ).toBe(true);
      expect(
        chain.some(
          (at) => at.name === "media" && /prefers-reduced-motion:\s*no-preference/.test(at.params),
        ),
        rule.selector,
      ).toBe(true);
    }
  });

  it("defines the four keyframes", () => {
    const keyframes: string[] = [];
    root.walkAtRules("keyframes", (at) => {
      keyframes.push(at.params);
    });
    for (const name of ["ondas", "orelha-flutua", "faixa", "desenha-curva"]) {
      expect(keyframes).toContain(name);
    }
  });
});
