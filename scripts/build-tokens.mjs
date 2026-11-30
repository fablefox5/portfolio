// Generates src/styles/tokens.css from design-system/tokens.json.
// Run with `npm run tokens` after updating tokens.json from the design system.
import { readFile, writeFile } from "node:fs/promises";

const src = new URL("../design-system/tokens.json", import.meta.url);
const out = new URL("../src/styles/tokens.css", import.meta.url);
const tokens = JSON.parse(await readFile(src, "utf8"));

const themes = tokens.color.themes.map((t) => t.id);
const alias = (v) => (typeof v === "string" && /^\{.+\}$/.test(v) ? `var(--${v.slice(1, -1)})` : v);
const valueFor = (tok, theme) =>
  typeof tok.value === "object" ? alias(tok.value[theme] ?? tok.value[themes[0]]) : alias(tok.value);

const themed = [...tokens.color.tokens, ...(tokens.shadow?.tokens ?? [])];
const blocks = themes.map((theme, i) => {
  const selector = i === 0 ? `:root, [data-theme="${theme}"]` : `[data-theme="${theme}"]`;
  const lines = themed.map((tok) => `  --${tok.name}: ${valueFor(tok, theme)};`);
  return `${selector} {\n${lines.join("\n")}\n}`;
});

const flat = ["spacing", "radius", "duration", "easing", "size", "zIndex", "breakpoint"]
  .flatMap((family) => tokens[family]?.tokens ?? [])
  .map((tok) => `  --${tok.name}: ${tok.value};`);

const css = `/* Generated from design-system/tokens.json by scripts/build-tokens.mjs. Do not edit by hand. */
${blocks.join("\n")}
:root {
${flat.join("\n")}
}
`;
await writeFile(out, css);
console.log(`Wrote ${out.pathname}`);
