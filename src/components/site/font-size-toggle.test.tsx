import { readFileSync } from "node:fs";
import path from "node:path";
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import postcss from "postcss";
import { afterEach, describe, expect, it } from "vitest";
import { FONT_SCALE_KEY, FONT_SCALE_SCRIPT, FontSizeToggle } from "./font-size-toggle";

// A regra que transforma data-font-scale em tamanho de fonte vem do CSS real.
const css = postcss.parse(readFileSync(path.resolve(__dirname, "../../app/globals.css"), "utf8"));
function rootFontSize() {
  let size = "100%";
  css.walkRules((rule) => {
    if (document.documentElement.matches(rule.selector)) {
      rule.walkDecls("font-size", (decl) => {
        size = decl.value;
      });
    }
  });
  return size;
}

afterEach(() => {
  delete document.documentElement.dataset.fontScale;
  localStorage.clear();
});

describe("font size toggle", () => {
  it("sets 112.5 percent", async () => {
    const user = userEvent.setup();
    render(<FontSizeToggle />);
    const button = screen.getByRole("button", { name: "A+, aumentar o tamanho do texto" });
    expect(button).toHaveTextContent("A+");
    expect(button).toHaveAttribute("aria-pressed", "false");
    expect(rootFontSize()).toBe("100%");

    await user.click(button);
    expect(rootFontSize()).toBe("112.5%");
    expect(button).toHaveAttribute("aria-pressed", "true");
    expect(localStorage.getItem(FONT_SCALE_KEY)).toBe("lg");
  });

  it("returns to 100 percent", async () => {
    const user = userEvent.setup();
    render(<FontSizeToggle />);
    const button = screen.getByRole("button", { name: "A+, aumentar o tamanho do texto" });

    await user.click(button);
    await user.click(button);
    expect(rootFontSize()).toBe("100%");
    expect(button).toHaveAttribute("aria-pressed", "false");
    expect(localStorage.getItem(FONT_SCALE_KEY)).toBeNull();
  });

  it("head script reapplies the saved scale", () => {
    localStorage.setItem(FONT_SCALE_KEY, "lg");
    act(() => {
      new Function(FONT_SCALE_SCRIPT)();
    });
    expect(rootFontSize()).toBe("112.5%");
  });
});
