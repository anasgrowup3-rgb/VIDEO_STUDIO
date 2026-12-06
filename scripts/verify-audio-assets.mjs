import { createHash } from "node:crypto";
import { readFile, stat } from "node:fs/promises";
import { spawn } from "node:child_process";
import { join } from "node:path";

const manifests = [
  { path: "public/assets/audio/cc0/manifest.json", root: "public/assets/audio/cc0", expected: 103, kind: "SFX" },
  { path: "public/assets/music/cc0/manifest.json", root: "public/assets/music/cc0", expected: 2, kind: "music" },
  { path: "public/assets/music/cc0/kenney-jingles/manifest.json", root: "public/assets/music/cc0/kenney-jingles", expected: 85, kind: "music jingles" }
];

function probe(path) {
  return new Promise((resolve, reject) => {
    const child = spawn("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "json", path], { stdio: ["ignore", "pipe", "pipe"] });
    let stdout = "";
    let stderr = "";
    child.stdout.setEncoding("utf8").on("data", (chunk) => stdout += chunk);
    child.stderr.setEncoding("utf8").on("data", (chunk) => stderr += chunk);
    child.on("error", reject);
    child.on("close", (code) => {
      if (code !== 0) return reject(new Error(`ffprobe failed for ${path}: ${stderr}`));
      try { resolve(Number(JSON.parse(stdout).format?.duration)); } catch (error) { reject(error); }
    });
  });
}

let verified = 0;
for (const manifestInfo of manifests) {
  const manifest = JSON.parse(await readFile(manifestInfo.path, "utf8"));
  const files = manifest.files ?? manifest.tracks;
  if (!Array.isArray(files) || files.length !== manifestInfo.expected) {
    throw new Error(`Expected ${manifestInfo.expected} ${manifestInfo.kind} files; found ${files?.length ?? 0}`);
  }
  for (const item of files) {
    const relative = item.file;
    const path = join(manifestInfo.root, relative);
    const info = await stat(path);
    if (!info.isFile() || info.size < 128) throw new Error(`Missing or invalid audio file: ${path}`);
    const bytes = await readFile(path);
    const hash = createHash("sha256").update(bytes).digest("hex");
    if (item.sha256 && hash !== item.sha256) throw new Error(`SHA-256 mismatch: ${path}`);
    const duration = await probe(path);
    if (!Number.isFinite(duration) || duration <= 0) throw new Error(`Invalid audio duration: ${path}`);
    verified++;
  }
  console.log(`Verified ${files.length} ${manifestInfo.kind} files with ffprobe.`);
}
console.log(`Audio asset integrity check passed: ${verified} files.`);
