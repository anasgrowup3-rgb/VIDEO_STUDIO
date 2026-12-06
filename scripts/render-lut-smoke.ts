import { mkdir, rm, stat } from "node:fs/promises";
import { spawn } from "node:child_process";
import { resolve } from "node:path";
import { applyLutToVideo, LUT_PRESETS } from "../src/media/lut.js";
import { probeMedia } from "../src/media/probe.js";

function run(command: string, args: string[]): Promise<{ stdout: string; stderr: string }> {
  return new Promise((resolvePromise, reject) => {
    const child = spawn(command, args, { stdio: ["ignore", "pipe", "pipe"] });
    let stdout = "", stderr = "";
    child.stdout.setEncoding("utf8").on("data", (chunk: string) => { stdout += chunk; });
    child.stderr.setEncoding("utf8").on("data", (chunk: string) => { stderr += chunk; });
    child.once("error", reject);
    child.once("close", (code) => code === 0 ? resolvePromise({ stdout, stderr }) : reject(new Error(command + " failed: " + stderr.slice(-2000))));
  });
}
async function frameHash(path: string): Promise<string> {
  const result = await run("ffmpeg", ["-hide_banner", "-i", path, "-frames:v", "1", "-f", "md5", "-"]);
  return result.stdout.trim().split("=").at(-1) ?? "";
}
async function hasAudioStream(path: string): Promise<boolean> {
  const result = await run("ffprobe", [
    "-v", "error", "-select_streams", "a:0", "-show_entries", "stream=codec_type",
    "-of", "default=noprint_wrappers=1:nokey=1", path
  ]);
  return result.stdout.trim() === "audio";
}
const directory = resolve("/tmp/video-studio-lut-smoke");
const source = resolve(directory, "source.mp4");
const control = resolve(directory, "control.mp4");
await mkdir(directory, { recursive: true });
try {
  await run("ffmpeg", [
    "-hide_banner", "-y",
    "-f", "lavfi", "-i", "testsrc2=size=480x270:rate=24:duration=2",
    "-f", "lavfi", "-i", "sine=frequency=440:sample_rate=48000:duration=2",
    "-shortest", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "96k",
    "-movflags", "+faststart", source
  ]);
  await run("ffmpeg", ["-hide_banner", "-y", "-i", source, "-map", "0:v:0", "-map", "0:a:0", "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p", "-c:a", "copy", "-movflags", "+faststart", control]);
  if (!(await hasAudioStream(source))) throw new Error("LUT smoke input is missing its AAC audio stream.");
  const controlHash = await frameHash(control);
  for (const [id, lutPath] of Object.entries(LUT_PRESETS)) {
    const output = resolve(directory, id + ".mp4");
    await applyLutToVideo(source, output, lutPath);
    const [info, file, gradedHash, audioPreserved] = await Promise.all([
      probeMedia(output, id), stat(output), frameHash(output), hasAudioStream(output)
    ]);
    if (info.kind !== "video" || info.width !== 480 || info.height !== 270 || Math.abs((info.durationSeconds ?? 0) - 2) > 0.15 || file.size < 10_000) {
      throw new Error("LUT MP4 failed ffprobe validation: " + id + " " + JSON.stringify(info) + " " + file.size);
    }
    if (!gradedHash || gradedHash === controlHash) throw new Error("LUT did not visibly change rendered pixels relative to an identical ungraded encode: " + id);
    if (!audioPreserved) throw new Error("LUT export did not preserve the source audio stream: " + id);
    process.stdout.write("Verified LUT MP4: " + id + " · " + info.width + "x" + info.height + " · " + info.durationSeconds?.toFixed(2) + "s · frame changed · audio preserved\n");
  }
  process.stdout.write("All bundled LUTs visibly changed rendered frames, preserved AAC audio, and passed ffprobe validation.\n");
} finally {
  await rm(directory, { recursive: true, force: true });
}
