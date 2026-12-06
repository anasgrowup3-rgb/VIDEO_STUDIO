import { spawn } from "node:child_process";

function runFfmpeg(args: string[]): Promise<string> {
  return new Promise((resolve, reject) => {
    const child = spawn("ffmpeg", args, { stdio: ["ignore", "ignore", "pipe"] });
    let stderr = "";
    child.stderr.setEncoding("utf8").on("data", (chunk: string) => stderr += chunk);
    child.on("error", (error) => reject(new Error(`Unable to start ffmpeg: ${error.message}`)));
    child.on("close", (code) => code === 0 ? resolve(stderr) : reject(new Error(`ffmpeg exited ${code}: ${stderr.slice(-2500)}`)));
  });
}

export type SceneBoundary = { timeSeconds: number; score?: number };
export type SilenceRange = { startSeconds: number; endSeconds: number };

/** Detects visual shot boundaries from the actual source file using FFmpeg's scene score. */
export async function detectSceneChanges(path: string, threshold = 0.32): Promise<SceneBoundary[]> {
  if (!(threshold > 0 && threshold < 1)) throw new Error("Scene threshold must be between 0 and 1.");
  const log = await runFfmpeg(["-hide_banner", "-i", path, "-vf", `select='gt(scene,\${threshold})',showinfo`, "-an", "-f", "null", "-"]);
  const results: SceneBoundary[] = [];
  for (const match of log.matchAll(/pts_time:([0-9.]+)/g)) {
    const timeSeconds = Number(match[1]);
    if (Number.isFinite(timeSeconds)) results.push({ timeSeconds });
  }
  return results;
}

/** Finds quiet intervals using FFmpeg silencedetect; it does not remove or rewrite media. */
export async function detectSilence(path: string, noiseDb = -35, minimumDuration = 0.45): Promise<SilenceRange[]> {
  if (!Number.isFinite(noiseDb) || !(minimumDuration > 0)) throw new Error("Invalid silence detection settings.");
  const log = await runFfmpeg(["-hide_banner", "-i", path, "-af", `silencedetect=noise=${noiseDb}dB:d=${minimumDuration}`, "-f", "null", "-"]);
  const ranges: SilenceRange[] = [];
  let openStart: number | undefined;
  for (const line of log.split("\n")) {
    const start = line.match(/silence_start: ([0-9.]+)/);
    const end = line.match(/silence_end: ([0-9.]+)/);
    if (start) openStart = Number(start[1]);
    if (end && openStart !== undefined) {
      const endSeconds = Number(end[1]);
      if (Number.isFinite(openStart) && Number.isFinite(endSeconds) && endSeconds >= openStart) {
        ranges.push({ startSeconds: openStart, endSeconds });
      }
      openStart = undefined;
    }
  }
  return ranges;
}
