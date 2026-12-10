import { cp, mkdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
const outdir = path.join(root, "dist");
const blankPage = await Bun.file(path.join(root, "src/index.html")).text();

await rm(outdir, { recursive: true, force: true });
await mkdir(outdir, { recursive: true });
await writeFile(path.join(outdir, "index.html"), blankPage);
await writeFile(path.join(outdir, "404.html"), blankPage);
await cp(path.join(root, "public"), outdir, { recursive: true, force: true });

console.log("Built the blank page.");
