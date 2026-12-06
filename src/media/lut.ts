import { spawn } from "node:child_process";
import { resolve } from "node:path";

export const LUT_PRESETS = {
  "cinematic-neutral": resolve("public/luts/cinematic-neutral.cube"),
  "warm-film": resolve("public/luts/warm-film.cube"),
  "teal-orange": resolve("public/luts/teal-orange.cube")
} as const;

export type LutPresetId = keyof typeof LUT_PRESETS;

export function isLutPresetId(value: string): value is LutPresetId {
  return Object.prototype.hasOwnProperty.call(LUT_PRESETS, value);
}

export function applyLutToVideo(inputPath: string, outputPath: string, lutPath: string): Promise<void> {
  if (!Object.values(LUT_PRESETS).includes(resolve(lutPath) as (typeof LUT_PRESETS)[LutPresetId])) {
    throw new Error("Unrecognized LUT file. Only bundled, license-verified LUT presets may be applied.");
  }
  return new Promise((resolvePromise, reject) => {
    const child = spawn("ffmpeg", [
      "-hide_banner", "-y", "-i", inputPath,
      "-vf", `lut3d=file='${resolve(lutPath).replace(/'/g, "'\\''")}':interp=tetrahedral`,
      "-map", "0:v:0", "-map", "0:a?",
      "-c:v", "libx264", "-preset", "medium", "-crf", "18",
      "-pix_fmt", "yuv420p", "-c:a", "copy", "-movflags", "+faststart",
      outputPath
    ], { stdio: ["ignore", "ignore", "pipe"] });
    let stderr = "";
    child.stderr.setEncoding("utf8").on("data", (chunk: string) => { stderr += chunk; });
    child.once("error", reject);
    child.once("close", (code) => code === 0
      ? resolvePromise()
      : reject(new Error(`FFmpeg LUT grading failed (exit ${code}): ${stderr.slice(-3000)}`)));
  });
}
