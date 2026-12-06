import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

const sourceRoot = join(process.cwd(), "vendor", "motion-graphics", "skills", "sound-effects");
const manifestPath = join(sourceRoot, "sfx", "manifest.json");
const outputRoot = join(process.cwd(), "public", "assets", "audio", "cc0");

const selected = [
  "whoosh/fs-264777-swoosh.ogg",
  "whoosh/fs-169867-swoosh.ogg",
  "whoosh/fs-127197-fast-simple-chop-5-aif.ogg",
  "whoosh/fs-683101-quick-woosh.ogg",
  "pop/fs-447910-plop.ogg",
  "pop/fs-467951-ui-button-click.ogg",
  "pop/kenney-interface-drop-001.ogg",
  "typing/fs-323432-typing.ogg",
  "typing/fs-79388-keyboard-typing-wav.ogg",
  "riser/fs-685256-riser-sound-effect-short-wav.ogg",
  "riser/kenney-digital-phaserup1.ogg",
  "impact/fs-177242-cinematic-impact.ogg",
  "impact/fs-222517-dramatic-hit.ogg",
  "impact/kenney-impact-impactpunch-heavy-000.ogg",
  "click/kenney-interface-click-001.ogg",
  "click/kenney-interface-select-001.ogg",
  "ding/kenney-interface-confirmation-001.ogg",
  "ding/kenney-interface-glass-001.ogg",
  "ui-blip/kenney-digital-twotone1.ogg",
  "glitch/kenney-sci-computernoise-000.ogg",
  "transition/kenney-interface-maximize-005.ogg",
  "transition/kenney-interface-minimize-001.ogg",
  "transition/fs-702773-swipe-wav.ogg",
  "ambience/fs-329533-room-tone-in-an-apartment-livi.ogg",
  "ambience/fs-426767-apartment-room-tone-wav.ogg"
];

const sourceManifest = JSON.parse(await readFile(manifestPath, "utf8"));
const licenses = await readFile(join(sourceRoot, "LICENSES.md"), "utf8");
if (!licenses.includes("all CC0 1.0")) throw new Error("Upstream CC0 license declaration not found.");

const copied = [];
for (const relativePath of selected) {
  const entry = sourceManifest.bundled.find((item) => item.file === relativePath);
  if (!entry || entry.license !== "CC0 1.0" || entry.bundled !== true) {
    throw new Error(`Asset is not explicitly marked bundled CC0: ${relativePath}`);
  }
  const from = join(sourceRoot, "sfx", relativePath);
  const to = join(outputRoot, relativePath);
  await mkdir(join(to, ".."), { recursive: true });
  await copyFile(from, to);
  copied.push({
    id: `cc0-${relativePath.replace(/\.ogg$/,"").replace(/[^a-z0-9]+/gi,"-").toLowerCase()}`,
    file: relativePath,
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
