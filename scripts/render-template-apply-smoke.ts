import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
import { copyFile, mkdir, rm, stat } from "node:fs/promises";
import { resolve } from "node:path";
import { probeMedia } from "../src/media/probe.js";

const serveUrl = await bundle({ entryPoint: resolve("src/index.ts") });
const template = await selectComposition({ serveUrl, id: "social-reel" });
const templateFrames = Math.min(template.durationInFrames, Math.max(1, Math.round(template.fps * 3)));
const relativeTemplatePath = "generated/templates/template-apply-smoke.mp4";
const templatePath = resolve("public", relativeTemplatePath);
const bundleTemplatePath = resolve(serveUrl, "public", relativeTemplatePath);
const outputPath = "/tmp/video-studio-template-apply-smoke.mp4";
await mkdir(resolve("public/generated/templates"), { recursive: true });
await mkdir(resolve(serveUrl, "public/generated/templates"), { recursive: true });

try {
  await renderMedia({
    composition: template,
    serveUrl,
    codec: "h264",
    outputLocation: templatePath,
    frameRange: [0, templateFrames - 1],
    chromiumOptions: { gl: "swangle", features: { CanvasDrawElement: true } },
    timeoutInMilliseconds: 120_000
  });

  await copyFile(templatePath, bundleTemplatePath);

  const props = {
    assetPath: "",
    durationSeconds: 5,
    outputWidth: 1920,
    outputHeight: 1080,
    fps: 30,
    title: "Template integration test",
    subtitle: "Rendered as an actual intro segment",
    styleId: "creator-fast-cut",
    audioPath: "",
    fontFamily: "Inter",
    transitionId: "remotion-fade",
    effectId: "kinetic-title",
    trimStartFrame: 0,
    trimEndFrame: 150,
    captions: [],
    templateAssetPath: relativeTemplatePath,
    templateDurationFrames: Math.max(1, Math.ceil((templateFrames / template.fps) * 30))
  };
  const editor = await selectComposition({ serveUrl, id: "EditorVideo", inputProps: props });
  await renderMedia({
    composition: editor,
    serveUrl,
    codec: "h264",
    outputLocation: outputPath,
    inputProps: props,
    chromiumOptions: { gl: "swangle", features: { CanvasDrawElement: true } },
    timeoutInMilliseconds: 120_000
  });
  const file = await stat(outputPath);
  const info = await probeMedia(outputPath, "template-apply-smoke");
  if (!file.isFile() || file.size < 10_000 || info.kind !== "video" || info.width !== 1920 || info.height !== 1080 || (info.durationSeconds ?? 0) < 4.5) {
    throw new Error("Selected template was not correctly integrated into the final editor render.");
  }
  process.stdout.write(`Verified actual template-to-editor render: social-reel -> EditorVideo, ${file.size} bytes, ${info.durationSeconds?.toFixed(2)}s.\n`);
} finally {
  await rm(templatePath, { force: true });
  await rm(bundleTemplatePath, { force: true });
}
