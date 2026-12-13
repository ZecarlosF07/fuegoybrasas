import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import colors from "tailwindcss/colors";
import { expect, it } from "vitest";

import theme from "../../../tailwind.config";

const palette = theme.theme.extend.colors;
const defaults = Object.keys(colors).filter((key) => !["inherit", "current", "transparent"].includes(key));
const utility = /\b(?:bg|text|border(?:-[trblxyse])?|ring(?:-offset)?|outline|fill|stroke|accent|caret|decoration|divide|placeholder|from|via|to|shadow)-([a-z]+)(?:-([a-z0-9-]+))?\b/g;
const literal = /#[\da-f]{3,8}\b|\b(?:rgba?|hsla?|(?:ok)?lch|(?:ok)?lab|hwb|color-mix)\(/i;

function isOutsideTheme(token: string, group: string, key: string) {
  if (token.startsWith("text-") && Object.hasOwn(theme.theme.extend.fontSize, token.slice(5))) return false;
  if (group === "brand" || group === "payment") return !Object.hasOwn(palette[group], key);
  return defaults.includes(group);
}

function inspectFile(file: string) {
  const source = readFileSync(join("src", file), "utf8");
  const issues: string[] = [];
  const raw = source.match(literal);
  if (raw) issues.push(`${file} · ${raw[0]}`);
  for (const [token, group, key] of source.matchAll(utility)) {
    if (isOutsideTheme(token, group, key)) issues.push(`${file} · ${token}`);
  }
  return issues;
}

it("usa el tema de identidad en todos los componentes", () => {
  const files = readdirSync("src", { recursive: true, encoding: "utf8" });
  const sources = files.filter((path) => /\.(?:tsx?|css)$/.test(path) && !path.includes(".test."));
  expect(sources.flatMap(inspectFile)).toEqual([]);
});
