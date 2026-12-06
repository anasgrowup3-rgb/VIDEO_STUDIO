import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawn } from "node:child_process";
import { detectSceneChanges, detectSilence } from "../src/media/analyze";
import { probeMedia } from "../src/media/probe";

function run(command: string, args: string[]): Promise<void> {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { stdio: ["ignore", "ignore", "pipe"] });
    let stderr = "";
    child.stderr.setEncoding("utf8").on("data", (chunk: string) => stderr += chunk);
    child.on("error", reject);
    child.on("close", (code) => code === 0 ? resolve() : reject(new Error(`${command} failed (${code}): ${stderr.slice(-3000)}`)));
  });
}

const directory = await mkdtemp(join(tmpdir(), "video-studio-analysis-"));
const sample = join(directory, "two-scenes-silent-audio.mp4");
try {
  await run("ffmpeg", [
    "-hide_banner", "-y",
    "-f", "lavfi", "-i", "color=c=red:s=320x240:d=2:r=30",
    "-f", "lavfi", "-i", "color=c=blue:s=320x240:d=2:r=30",
    "-f", "lavfi", "-i", "anullsrc=r=48000:cl=stereo:d=4",
    "-filter_complex", "[0:v][1:v]concat=n=2:v=1:a=0[v]",
    "-map", "[v]", "-map", "2:a",
    "-c:v", "libx264", "-pix_fmt", "yuv420p", "-c:a", "aac", "-shortest", sample
  ]);
  const [asset, scenes, silences] = await Promise.all([
    probeMedia(sample, "synthetic-test"),
    detectSceneChanges(sample, 0.15),
    detectSilence(sample, -35, 0.3)
  ]);
  if (asset.kind !== "video" || (asset.durationSeconds ?? 0) < 3.8) throw new Error("Synthetic video probe failed.");
  if (scenes.length < 1) throw new Error("FFmpeg scene detector did not find the red-to-blue cut.");
  if (silences.length < 1) throw new Error("FFmpeg silence detector did not find the silent audio interval.");
  process.stdout.write(`FFmpeg integration passed: ${scenes.length} scene boundaries, ${silences.length} silence intervals, ${asset.durationSeconds?.toFixed(2)}s source.\n`);
} finally {
  await rm(directory, { recursive: true, force: true });
}
