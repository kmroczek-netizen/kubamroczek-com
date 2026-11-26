import "server-only";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

/** Font files for next/og images (Satori needs woff/ttf, read at build time). */
export async function ogFonts() {
  const dir = join(process.cwd(), "node_modules", "@fontsource");
  const [archivo, mono] = await Promise.all([
    readFile(join(dir, "archivo", "files", "archivo-latin-800-normal.woff")),
    readFile(join(dir, "ibm-plex-mono", "files", "ibm-plex-mono-latin-500-normal.woff")),
  ]);
  return [
    { name: "Archivo", data: archivo, weight: 800 as const, style: "normal" as const },
    { name: "Plex Mono", data: mono, weight: 500 as const, style: "normal" as const },
  ];
}
