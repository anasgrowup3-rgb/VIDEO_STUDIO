import { copyFile, mkdir, readFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { dirname, resolve } from "node:path";

const root = resolve(".");
const packageRoot = resolve(root, "node_modules/opus-motion-library");
const packageEntry = resolve(packageRoot, "src/Root.tsx");
const source = resolve(root, "assets/opus-motion/specs/demo.json");
const target = resolve(packageRoot, "specs/demo.json");

if (!existsSync(packageEntry)) {
  throw new Error("opus-motion-library is missing after npm install; cannot apply the compatibility patch.");
}
if (!existsSync(source)) {
  throw new Error("VIDEO_STUDIO's pinned Opus demo fixture is missing.");
}
if (!existsSync(target)) {
  await mkdir(dirname(target), { recursive: true });
  await copyFile(source, target);
}
const demo = JSON.parse(await readFile(target, "utf8"));
if (!Array.isArray(demo.scenes) || demo.scenes.length === 0) {
  throw new Error("Opus Motion compatibility fixture is not a valid composition spec.");
}
process.stdout.write("Verified Opus Motion package compatibility: restored the omitted specs/demo.json required by src/Root.tsx.\n");
