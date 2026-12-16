import { mkdir, writeFile } from "node:fs/promises";
import { spawnSync } from "node:child_process";

const url = "https://commons.wikimedia.org/wiki/Special:Redirect/file/IBM_M2_sound.ogg";
const target = "out/app-m-ibm-m2-typing.ogg";
await mkdir("out", { recursive: true });
const response = await fetch(url, { headers: { "User-Agent": "VIDEO_STUDIO/1.0 (promotional video asset pipeline)" } });
if (!response.ok) throw new Error(`Keyboard SFX download failed: HTTP ${response.status}`);
const bytes = Buffer.from(await response.arrayBuffer());
if (bytes.length < 20_000) throw new Error("Keyboard SFX file is unexpectedly small.");
await writeFile(target, bytes);
const convert = spawnSync("ffmpeg", ["-hide_banner","-y","-i",target,"-t","4.27","-ar","48000","-ac","1","-c:a","pcm_s16le","out/app-m-ibm-m2-typing.wav"], { encoding:"utf8" });
if (convert.status !== 0) throw new Error(convert.stderr || "Could not convert keyboard SFX.");
console.log("Downloaded and decoded the CC0 IBM Model M mechanical keyboard recording (4.27s).");
