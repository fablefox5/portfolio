import { readFile } from "node:fs/promises";
import { join } from "node:path";

/** Inter 650-ish (SemiBold 600) for generated images; satori needs woff/ttf, not woff2. */
export function interSemiBold() {
  return readFile(join(process.cwd(), "node_modules/@fontsource/inter/files/inter-latin-600-normal.woff"));
}
