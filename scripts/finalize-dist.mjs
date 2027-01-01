import { cpSync, existsSync, rmSync } from "node:fs";
import { resolve } from "node:path";

const root = process.cwd();
const outDir = resolve(root, "out");
const distDir = resolve(root, "dist");

if (!existsSync(outDir)) {
  console.error("Next.js static export directory `out/` was not produced.");
  process.exit(1);
}

rmSync(distDir, { recursive: true, force: true });
cpSync(outDir, distDir, { recursive: true });
console.log("Synced static export `out/` -> `dist/` for Cloudflare Pages.");
