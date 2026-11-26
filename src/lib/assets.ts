import "server-only";
import fs from "node:fs";
import path from "node:path";

/** True if a file exists in /public. Runs at build time, so missing photos never 404 in the browser. */
export function publicFileExists(src: string): boolean {
  if (!src) return false;
  if (/^https?:\/\//.test(src)) return true;
  try {
    return fs.statSync(path.join(process.cwd(), "public", src.replace(/^\//, ""))).isFile();
  } catch {
    return false;
  }
}
