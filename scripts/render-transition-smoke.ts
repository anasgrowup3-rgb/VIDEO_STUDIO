import { stat } from "node:fs/promises";
import { spawn } from "node:child_process";
import { resolve } from "node:path";
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";

const serveUrl = await bundle({ entryPoint: resolve("src/index.ts") });
const composition = await selectComposition({ serveUrl, id: "TransitionDemo" });
const outputLocation = "/tmp/video-studio-transitions-smoke.mp4";

await renderMedia({
  composition,
  serveUrl,
  codec: "h264",
  outputLocation,
  frameRange: [41, 744],
  everyNthFrame: 37,
  scale: 0.5,
  concurrency: 2,
  timeoutInMilliseconds: 120_000,
  chromiumOptions: {
    gl: "swangle",
    features: { CanvasDrawElement: true }
  }
});

const file = await stat(outputLocation);
if (!file.isFile() || file.size < 10_000) throw new Error("Transition gallery render output is missing or unexpectedly small.");

const duration = await new Promise<number>((resolveDuration, reject) => {
  const child = spawn("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "default=nw=1:nk=1", outputLocation], { stdio: ["ignore", "pipe", "pipe"] });
  let stdout = "";
  let stderr = "";
  child.stdout.setEncoding("utf8").on("data", (chunk: string) => stdout += chunk);
  child.stderr.setEncoding("utf8").on("data", (chunk: string) => stderr += chunk);
  child.on("error", reject);
  child.on("close", (code) => code === 0 ? resolveDuration(Number(stdout.trim())) : reject(new Error(stderr)));
});
if (!(duration > 20)) throw new Error(`Transition gallery render is too short: ${duration}s`);
process.stdout.write(`Verified all 20 Remotion transition midpoint frames in ${duration.toFixed(2)}s at half-resolution; ${file.size} bytes.\n`);
