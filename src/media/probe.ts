import { spawn } from "node:child_process";
import type { MediaAsset } from "../domain.js";

type ProbeFormat = { duration?: string };
type ProbeStream = { codec_type?: string; width?: number; height?: number; avg_frame_rate?: string; r_frame_rate?: string };
type ProbeOutput = { format?: ProbeFormat; streams?: ProbeStream[] };

function run(command: string, args: string[]): Promise<string> {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { stdio: ["ignore", "pipe", "pipe"] });
    let stdout = "";
    let stderr = "";
    child.stdout.setEncoding("utf8").on("data", (chunk: string) => stdout += chunk);
    child.stderr.setEncoding("utf8").on("data", (chunk: string) => stderr += chunk);
    child.on("error", (error) => reject(new Error(`Unable to start ${command}: ${error.message}`)));
    child.on("close", (code) => code === 0 ? resolve(stdout) : reject(new Error(`${command} exited ${code}: ${stderr.slice(-2000)}`)));
  });
}

function parseRate(rate?: string): number | undefined {
  if (!rate || rate === "0/0") return undefined;
  const [n, d] = rate.split("/").map(Number);
  return d ? n! / d : undefined;
}

export async function probeMedia(path: string, id: string): Promise<MediaAsset> {
  const output = await run("ffprobe", ["-v", "error", "-show_format", "-show_streams", "-of", "json", path]);
  const data = JSON.parse(output) as ProbeOutput;
  const streams = data.streams ?? [];
  const video = streams.find((stream) => stream.codec_type === "video");
  const audio = streams.some((stream) => stream.codec_type === "audio");
  const kind = video ? "video" : audio ? "audio" : "image";
  return {
    id, path, kind,
    durationSeconds: Number(data.format?.duration) || undefined,
    width: video?.width,
    height: video?.height,
    fps: parseRate(video?.avg_frame_rate ?? video?.r_frame_rate),
    hasAudio: audio
  };
}

export async function checkFfmpegAvailability(): Promise<{ ffmpeg: boolean; ffprobe: boolean }> {
  const check = async (bin: string) => {
    try { await run(bin, ["-version"]); return true; } catch { return false; }
  };
  const [ffmpeg, ffprobe] = await Promise.all([check("ffmpeg"), check("ffprobe")]);
  return { ffmpeg, ffprobe };
}