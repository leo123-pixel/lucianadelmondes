// @vitest-environment node
import { readFileSync } from "node:fs";
import path from "node:path";
import ts from "typescript";
import { describe, expect, it } from "vitest";

// Pesos e estilos de design.md, seção Fontes.
const EXPECTED = {
  Cinzel: { weight: ["400"], style: ["normal"] },
  Cormorant_Garamond: { weight: ["400", "500"], style: ["normal", "italic"] },
  Jost: { weight: ["400", "500"], style: ["normal"] },
  Italianno: { weight: ["400"], style: ["normal"] },
};

function readFontCalls() {
  const file = path.resolve(__dirname, "fonts.ts");
  const source = ts.createSourceFile(file, readFileSync(file, "utf8"), ts.ScriptTarget.Latest);
  const calls: Record<
    string,
    { weight: string[]; style: string[]; subsets: string[]; preload: boolean }
  > = {};

  const strings = (node: ts.Expression | undefined) =>
    node && ts.isArrayLiteralExpression(node)
      ? node.elements.map((element) => (element as ts.StringLiteral).text)
      : node && ts.isStringLiteral(node)
        ? [node.text]
        : undefined;

  const visit = (node: ts.Node) => {
    if (ts.isCallExpression(node) && ts.isIdentifier(node.expression)) {
      const options = node.arguments[0];
      if (options && ts.isObjectLiteralExpression(options)) {
        const prop = (name: string) =>
          options.properties.find(
            (p): p is ts.PropertyAssignment =>
              ts.isPropertyAssignment(p) && ts.isIdentifier(p.name) && p.name.text === name,
          )?.initializer;
        calls[node.expression.text] = {
          weight: strings(prop("weight")) ?? [],
          style: strings(prop("style")) ?? ["normal"],
          subsets: strings(prop("subsets")) ?? [],
          preload: prop("preload")?.kind === ts.SyntaxKind.TrueKeyword,
        };
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  return calls;
}

describe("fonts", () => {
  it("loads only the listed weights", () => {
    const calls = readFontCalls();
    expect(Object.keys(calls).sort()).toEqual(Object.keys(EXPECTED).sort());
    for (const [family, expected] of Object.entries(EXPECTED)) {
      expect(calls[family].weight, family).toEqual(expected.weight);
      expect(calls[family].style, family).toEqual(expected.style);
      expect(calls[family].subsets, family).toEqual(["latin"]);
    }
  });

  it("preloads only the fonts of the titles and of the text", () => {
    const calls = readFontCalls();
    const preloaded = Object.keys(calls).filter((family) => calls[family].preload);
    expect(preloaded.sort()).toEqual(["Cinzel", "Cormorant_Garamond"]);
  });
});
