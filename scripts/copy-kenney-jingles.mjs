import { createHash } from "node:crypto";
import { copyFile, mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";

const sourceRoot = join(process.cwd(), "vendor", "kenney-music-jingles", "addons", "kenney music jingles");
const outputRoot = join(process.cwd(), "public", "assets", "music", "cc0", "kenney-jingles");
const license = await readFile(join(process.cwd(), "vendor", "kenney-music-jingles", "LICENSE"), "utf8");
if (!license.includes("CC0 1.0 Universal")) throw new Error("Kenney music-jingles CC0 license not found.");

const categories = await readdir(sourceRoot, { withFileTypes: true });
const copied = [];
for (const category of categories.filter((entry) => entry.isDirectory())) {
  const categorySlug = category.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const files = await readdir(join(sourceRoot, category.name));
  for (const file of files.filter((name) => name.toLowerCase().endsWith(".ogg"))) {
    const from = join(sourceRoot, category.name, file);
    const relative = join(categorySlug, file);
    const to = join(outputRoot, relative);
    await mkdir(dirname(to), { recursive: true });
    await copyFile(from, to);
    const sha256 = createHash("sha256").update(await readFile(from)).digest("hex");
    copied.push({
      id: `kenney-jingle-${relative.replace(/[.]ogg$/,"").replace(/[^a-z0-9]+/gi,"-").toLowerCase()}`,
      file: relative,
      category: category.name,
      title: file.replace(/[.]ogg$/,"").replace(/[_-]+/g," "),
      sha256,
      license: "CC0 1.0",
      creator: "Kenney",
      sourceUrl: "https://kenney.nl/assets/music-jingles"
    });
  }
}
if (copied.length !== 85) throw new Error(`Expected 85 Kenney music jingles, copied ${copied.length}`);
await writeFile(join(outputRoot, "manifest.json"), JSON.stringify({
  sourceRepository: "https://github.com/Boyquotes/kenney-music-jingles-for-godot",
  sourceCommit: "1312c1a8ab2b5830136a5f53ea8c570389bd0808",
  license: "CC0 1.0",
  sourcePack: "Kenney Music Jingles — 85 short musical cues",
  files: copied
}, null, 2));
console.log(`Copied and SHA-256 indexed ${copied.length} Kenney CC0 music jingles.`);
