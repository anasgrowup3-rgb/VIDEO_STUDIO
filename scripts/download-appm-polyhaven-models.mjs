import { mkdir, readFile, writeFile } from "node:fs/promises";
import { basename, join } from "node:path";

const ids = [
  "Camera_01",
  "Classic_Laptop",
  "Vintage_Video_Camera",
  "Television_02",
  "Vintage_Spacecraft_Instrument",
  "Portable_Cassette_Player"
];
const root = "public/assets/models/polyhaven";
const headers = { "User-Agent": "VIDEO_STUDIO/1.0 (CC0 promotional video asset pipeline)" };
await mkdir(root, { recursive: true });
const downloaded = [];

async function fetchJson(url) {
  const response = await fetch(url, { headers });
  if (!response.ok) throw new Error(`Poly Haven API failed: HTTP ${response.status} for ${url}`);
  return response.json();
}
async function download(url, destination) {
  const response = await fetch(url, { headers });
  if (!response.ok) throw new Error(`Poly Haven asset download failed: HTTP ${response.status} for ${url}`);
  const bytes = Buffer.from(await response.arrayBuffer());
  if (bytes.length < 128) throw new Error(`Downloaded model file is unexpectedly small: ${destination}`);
  await writeFile(destination, bytes);
  return bytes;
}

for (const id of ids) {
  const files = await fetchJson(`https://api.polyhaven.com/files/${id}`);
  const variant = files.gltf?.["1k"];
  const main = variant?.gltf;
  if (!main?.url || !main.include || Object.keys(main.include).length === 0) {
    throw new Error(`Poly Haven has no complete 1k glTF package for ${id}`);
  }
  const dir = join(root, id);
  await mkdir(dir, { recursive: true });
  const mainBytes = await download(main.url, join(dir, "scene.gltf"));
  const document = JSON.parse(mainBytes.toString("utf8"));
  const included = Object.entries(main.include);
  for (const [relative, info] of included) {
    if (!info?.url) throw new Error(`Missing include URL for ${id}/${relative}`);
    const fileName = basename(relative);
    await download(info.url, join(dir, fileName));
  }
  const rewrite = (value) => {
    if (Array.isArray(value)) return value.map(rewrite);
    if (value && typeof value === "object") {
      for (const [key, child] of Object.entries(value)) {
        if (key === "uri" && typeof child === "string" && !child.startsWith("data:")) {
          value[key] = basename(child);
        } else value[key] = rewrite(child);
      }
    }
    return value;
  };
  rewrite(document);
  await writeFile(join(dir, "scene.gltf"), JSON.stringify(document));
  downloaded.push({ id, format: "glTF 2.0", resolution: "1k", license: "CC0 1.0", source: `https://polyhaven.com/a/${id}`, includedFiles: included.length + 1 });
}
await writeFile(join(root, "manifest.json"), JSON.stringify({
  provider: "Poly Haven",
  license: "CC0 1.0",
  attribution: "3D assets from Poly Haven",
  assets: downloaded
}, null, 2));
console.log(`Downloaded and staged ${downloaded.length} real Poly Haven glTF models.`);
