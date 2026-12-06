import { createHash } from "node:crypto";
import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

const root = join(process.cwd(), "vendor", "super-bash-folds", "public", "assets", "audio", "open");
const output = join(process.cwd(), "public", "assets", "music", "cc0");
const licenses = await readFile(join(process.cwd(), "vendor", "super-bash-folds", "public", "assets", "audio", "LICENSES.md"), "utf8");
if (!licenses.includes("Two Simple Game Music Loops") || !licenses.includes("CC0 1.0")) {
  throw new Error("The upstream CC0 music declaration is missing.");
}
const sumsText = await readFile(join(root, "SHA256SUMS"), "utf8");
const expected = new Map(sumsText.split(/\r?\n/).filter(Boolean).map((line) => {
  const [hash, file] = line.trim().split(/\s+/);
  return [file, hash];
}));
const tracks = [
  { source: "music/menu-loop.ogg", output: "menu-loop.ogg", title: "Two Simple Game Music Loops — Menu", creator: "qubodup", sourceUrl: "https://opengameart.org/content/two-simple-game-music-loops" },
  { source: "music/battle-loop.ogg", output: "battle-loop.ogg", title: "Two Simple Game Music Loops — Battle", creator: "qubodup", sourceUrl: "https://opengameart.org/content/two-simple-game-music-loops" }
];
await mkdir(output, { recursive: true });
for (const track of tracks) {
  const bytes = await readFile(join(root, track.source));
  const actual = createHash("sha256").update(bytes).digest("hex");
  if (!expected.has(track.source) || expected.get(track.source) !== actual) {
    throw new Error(`SHA-256 mismatch for ${track.source}`);
  }
  await copyFile(join(root, track.source), join(output, track.output));
  track.sha256 = actual;
  track.license = "CC0 1.0";
  track.file = track.output;
}
await writeFile(join(output, "manifest.json"), JSON.stringify({
  sourceRepository: "https://github.com/blancmathis/Super_Bash_Folds",
  sourceCommit: "1028a3b739ef54efdcbe5a2ef0ad1714fe569c47",
  sourceLicense: "CC0 1.0",
  verifiedBy: "SHA-256 against upstream public manifest",
  tracks
}, null, 2));
console.log(`Copied and SHA-256 verified ${tracks.length} CC0 music loops`);
