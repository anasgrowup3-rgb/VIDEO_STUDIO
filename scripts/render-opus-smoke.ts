import { stat } from "node:fs/promises";
import { spawn } from "node:child_process";
import { renderOpusMotion } from "../src/assets/opus-motion";

const outputPath = "/tmp/video-studio-opus-confetti-smoke.webm";

await renderOpusMotion({
  id: "confetti-burst",
  props: { background: "transparent", showSubject: false },
  format: "portrait",
  fps: 30,
  frames: 60,
  alpha: true,
  outputPath
});

const info = await stat(outputPath);
if (!info.isFile() || info.size < 1024) throw new Error("Opus Motion alpha smoke render produced an invalid file.");

const duration = await new Promise<number>((resolve, reject) => {
  const child = spawn("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "default=nw=1:nk=1", outputPath], { stdio: ["ignore", "pipe", "pipe"] });
  let stdout = "";
  let stderr = "";
  child.stdout.setEncoding("utf8").on("data", (chunk: string) => stdout += chunk);
  child.stderr.setEncoding("utf8").on("data", (chunk: string) => stderr += chunk);
  child.on("error", reject);
  child.on("close", (code) => code === 0 ? resolve(Number(stdout.trim())) : reject(new Error(stderr)));
});
if (!(duration > 0)) throw new Error("Opus Motion smoke output has no valid duration.");
process.stdout.write(`Opus Motion render verified: confetti-burst, ${info.size} bytes, ${duration.toFixed(2)} seconds.\n`);
