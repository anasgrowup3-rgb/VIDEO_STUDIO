import { stat } from "node:fs/promises";
import { resolve } from "node:path";
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
import { probeMedia } from "../src/media/probe.js";

const serveUrl = await bundle({ entryPoint: resolve("src/index.ts") });
const props = {
  projectName: "Showcase Smoke Test",
  tagline: "A real project promo composition.",
  description: "A compact showcase generated from project metadata.",
  features: ["Public project research", "Real Remotion composition", "Validated MP4 output"],
  sourceUrl: "https://github.com/example/showcase",
  screenshotPaths: [],
  audioPath: "",
  accentColor: "#8bb8ff",
  durationSeconds: 15,
  outputWidth: 1080,
  outputHeight: 1920,
  fps: 30
};
const composition = await selectComposition({ serveUrl, id: "ProjectShowcase", inputProps: props });
const outputLocation = "/tmp/video-studio-project-showcase-smoke.mp4";
await renderMedia({
  composition, serveUrl, codec: "h264", outputLocation, inputProps: props,
  scale: 0.5, concurrency: 2,
  chromiumOptions: { gl: "swangle", features: { CanvasDrawElement: true } },
  timeoutInMilliseconds: 180_000
});
const file = await stat(outputLocation);
const info = await probeMedia(outputLocation, "project-showcase-smoke");
if (!file.isFile() || file.size < 10_000 || info.kind !== "video" || info.width !== 540 || info.height !== 960 || Math.abs((info.durationSeconds ?? 0) - 15) > 0.2) {
  throw new Error(`Project Showcase output failed validation: ${JSON.stringify(info)}, ${file.size} bytes.`);
}
process.stdout.write(`Verified Project Showcase Remotion render: ${info.width}x${info.height}, ${info.durationSeconds?.toFixed(2)}s, ${file.size} bytes.\n`);
