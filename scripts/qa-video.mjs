import { mkdir, writeFile } from "node:fs/promises";
import { basename, dirname, resolve } from "node:path";
import { spawn } from "node:child_process";

const input = process.argv[2];
if (!input) throw new Error("Usage: node scripts/qa-video.mjs <video.mp4> [target-seconds]");
const video = resolve(input);
const targetSeconds = Number(process.argv[3] ?? 22);
const outDir = dirname(video);
const name = basename(video, ".mp4");
const run = (command, args) => new Promise((resolvePromise, reject) => {
  const child = spawn(command, args, { stdio: ["ignore", "pipe", "pipe"] });
  let stdout = "", stderr = "";
  child.stdout.setEncoding("utf8").on("data", (chunk) => stdout += chunk);
  child.stderr.setEncoding("utf8").on("data", (chunk) => stderr += chunk);
  child.once("error", reject);
  child.once("close", (code) => code === 0 ? resolvePromise({ stdout, stderr }) : reject(new Error(command + " failed (" + code + "): " + stderr.slice(-2500))));
});

await mkdir(outDir, { recursive: true });
const probe = JSON.parse((await run("ffprobe", ["-v","error","-show_streams","-show_format","-of","json",video])).stdout);
const v = probe.streams.find((s) => s.codec_type === "video");
const a = probe.streams.find((s) => s.codec_type === "audio");
const duration = Number(probe.format.duration);
const fps = v?.avg_frame_rate;
const fpsValue = fps?.includes("/") ? Number(fps.split("/")[0]) / Number(fps.split("/")[1]) : Number(fps);
const loud = await run("ffmpeg", ["-hide_banner","-i",video,"-af","ebur128=peak=true","-f","null","-"]);
const integrated = Number(/Integrated loudness:\s*I:\s*(-?[0-9.]+) LUFS/.exec(loud.stderr)?.[1]);
const truePeak = Number(/True peak:\s*Peak:\s*(-?[0-9.]+) dBFS/.exec(loud.stderr)?.[1]);
const scan = await run("ffmpeg", ["-hide_banner","-i",video,"-vf","blackdetect=d=0.08:pix_th=0.02,freezedetect=n=-50dB:d=1","-an","-f","null","-"]);
const black = [...scan.stderr.matchAll(/black_start:([0-9.]+) black_end:([0-9.]+) black_duration:([0-9.]+)/g)].map((m) => ({ start:Number(m[1]), end:Number(m[2]), duration:Number(m[3]) }));
const freezeStarts = [...scan.stderr.matchAll(/freeze_start:\\s*([0-9.]+)/g)].map((m) => Number(m[1]));
const freezeDurations = [...scan.stderr.matchAll(/freeze_duration:\\s*([0-9.]+)/g)].map((m) => Number(m[1]));
const freezes = freezeStarts.map((start, index) => ({ start, duration: freezeDurations[index] ?? 0 }));
const contact = resolve(outDir, name + "-contact.jpg");
await run("ffmpeg", ["-hide_banner","-y","-i",video,"-vf","fps=1,scale=270:480,tile=4x6","-frames:v","1",contact]);
const stillDir = resolve(outDir, name + "-stills");
await mkdir(stillDir, { recursive: true });
await run("ffmpeg", ["-hide_banner","-y","-i",video,"-vf","fps=1,scale=540:960","-q:v","3",resolve(stillDir,"%02d.jpg")]);
const checks = {
  resolution: v?.width === 1080 && v?.height === 1920,
  frameRate: Math.abs(fpsValue - 30) < 0.01,
  codec: v?.codec_name === "h264",
  duration: Math.abs(duration - targetSeconds) <= 0.1,
  audioTrack: Boolean(a),
  loudness: Number.isFinite(integrated) && integrated >= -15 && integrated <= -13,
  truePeak: Number.isFinite(truePeak) && truePeak <= -1,
  noBlackFrames: black.length === 0,
  noLongFreeze: freezes.length === 0
};
const report = {
  file: video, durationSeconds: duration, video: { codec:v?.codec_name, width:v?.width, height:v?.height, fps },
  audio: { codec:a?.codec_name, sampleRate:a?.sample_rate, channels:a?.channels, integratedLufs:integrated, truePeakDbfs:truePeak },
  blackIntervals: black, freezeIntervals: freezes, checks, contactSheet: contact, perSecondStills: stillDir,
  passed: Object.values(checks).every(Boolean)
};
const markdown = [
  "# Video QA report",
  "",
  "- File: " + video,
  "- Duration: " + duration.toFixed(3) + " s",
  "- Video: " + v?.codec_name + " " + v?.width + "x" + v?.height + " @ " + fps + " fps",
  "- Audio: " + (a ? a.codec_name + " / " + a.sample_rate + " Hz / " + a.channels + " channels" : "MISSING"),
  "- Integrated loudness: " + (Number.isFinite(integrated) ? integrated.toFixed(1) + " LUFS" : "unavailable"),
  "- True peak: " + (Number.isFinite(truePeak) ? truePeak.toFixed(1) + " dBFS" : "unavailable"),
  "- Black intervals: " + black.length,
  "- Freeze intervals >1s: " + freezes.length,
  "",
  "## Checks",
  ...Object.entries(checks).map(([key,value]) => "- " + (value ? "PASS" : "FAIL") + " — " + key),
  "",
  "## Visual review artifacts",
  "- Contact sheet: " + contact,
  "- Per-second stills: " + stillDir,
  "",
  "## Result",
  report.passed ? "PASS — inspect the contact sheet and stills by eye before delivery." : "FAIL — do not deliver until failed checks are fixed."
].join("\n");
await writeFile(resolve(outDir, name + "-qa-report.md"), markdown + "\n");
console.log(JSON.stringify(report,null,2));
if (!report.passed) process.exitCode = 1;
