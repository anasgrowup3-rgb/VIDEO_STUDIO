import { createHash } from "node:crypto";
import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

const sourceRoot = join(process.cwd(), "vendor", "motion-graphics", "skills", "sound-effects");
const manifestPath = join(sourceRoot, "sfx", "manifest.json");
const outputRoot = join(process.cwd(), "public", "assets", "audio", "cc0");

const sourceManifest = JSON.parse(await readFile(manifestPath, "utf8"));
const selectedAssets = sourceManifest.bundled.filter((item) => item.bundled === true && item.license === "CC0 1.0");
if (selectedAssets.length !== sourceManifest.bundled.length) throw new Error("Some upstream SFX entries are not verified CC0; refusing bulk copy.");
const licenses = await readFile(join(sourceRoot, "LICENSES.md"), "utf8");
if (!licenses.includes("all CC0 1.0")) throw new Error("Upstream CC0 license declaration not found.");

const copied = [];
for (const entry of selectedAssets) {
  const relativePath = entry.file;
  if (!entry || entry.license !== "CC0 1.0" || entry.bundled !== true) {
    throw new Error(`Asset is not explicitly marked bundled CC0: ${relativePath}`);
  }
  const from = join(sourceRoot, "sfx", relativePath);
  const to = join(outputRoot, relativePath);
  await mkdir(join(to, ".."), { recursive: true });
  await copyFile(from, to);
  const sha256 = createHash("sha256").update(await readFile(from)).digest("hex");
  copied.push({
    id: `cc0-${relativePath.replace(/\.ogg$/,"").replace(/[^a-z0-9]+/gi,"-").toLowerCase()}`,
    file: relativePath,
    sha256,
    category: entry.category,
    durationSeconds: entry.duration_s,
    license: entry.license,
    licenseUrl: entry.license_url,
    attribution: entry.attribution,
    sourceUrl: entry.source_url
  });
}
await writeFile(join(outputRoot, "manifest.json"), JSON.stringify({
  sourceRepository: "https://github.com/Barty-Bart/motion-graphics",
  sourceCommit: "3d83d987d658601d8a1269eb691622bdcd427335",
  license: "CC0 1.0",
  files: copied
}, null, 2));
console.log(`Copied and verified ${copied.length} CC0 audio assets to ${outputRoot}`);
