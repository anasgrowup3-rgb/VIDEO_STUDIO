import { spawn } from "node:child_process";
import { mkdtemp, mkdir, rm, stat, writeFile, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { createTimeline } from "../src/timeline/model";

const port = 3198;
const baseUrl = `http://127.0.0.1:${port}`;
const tempDir = await mkdtemp(join(tmpdir(), "video-studio-manual-upload-e2e-"));
const projectsDir = join(tempDir, "projects");
const videoPath = join(tempDir, "manual-source.mp4");
const audioPath = join(tempDir, "manual-music.wav");
const outputPath = resolve("out/manual-editor-upload-e2e.mp4");
let server: ReturnType<typeof spawn> | undefined;

function run(command: string, args: string[]): Promise<void> {
  return new Promise((resolvePromise, reject) => {
    const child = spawn(command, args, { stdio: ["ignore", "ignore", "pipe"] });
    let stderr = "";
    child.stderr.setEncoding("utf8").on("data", (chunk: string) => stderr += chunk);
    child.on("error", reject);
    child.on("close", (code) => code === 0 ? resolvePromise() : reject(new Error(`${command} failed (${code}): ${stderr.slice(-2500)}`)));
  });
}

async function upload(path: string, name: string, type: string) {
  const bytes = await readFile(path);
  const form = new FormData();
  form.append("file", new Blob([bytes], { type }), name);
  const response = await fetch(`${baseUrl}/api/assets`, { method: "POST", body: form });
  if (!response.ok) throw new Error(`Manual Editor upload failed (${response.status}): ${await response.text()}`);
  return (await response.json() as { asset: { id: string; kind: string; durationSeconds?: number; fps?: number; url: string } }).asset;
}

try {
  await mkdir(resolve("out"), { recursive: true });
  await run("ffmpeg", ["-hide_banner", "-y", "-f", "lavfi", "-i", "testsrc2=size=640x360:rate=30:duration=6", "-an", "-c:v", "libx264", "-pix_fmt", "yuv420p", videoPath]);
  await run("ffmpeg", ["-hide_banner", "-y", "-f", "lavfi", "-i", "sine=frequency=330:sample_rate=48000:duration=6", "-c:a", "pcm_s16le", audioPath]);
  process.env.PORT = String(port);
  process.env.VIDEO_STUDIO_PROJECTS_DIR = projectsDir;
  server = spawn(process.execPath, ["node_modules/tsx/dist/cli.mjs", "server/index.ts"], { env: process.env, stdio: ["ignore", "ignore", "pipe"] });
  let serverStderr = "";
  server.stderr?.setEncoding("utf8").on("data", (chunk: string) => serverStderr += chunk);
  let ready = false;
  for (let attempt = 0; attempt < 90; attempt++) {
    if (server.exitCode !== null) throw new Error(`Render API exited (code ${server.exitCode}): ${serverStderr.slice(-3000)}`);
    try { const response = await fetch(`${baseUrl}/api/health`); if (response.ok) { ready = true; break; } } catch { /* wait */ }
    await new Promise((resolvePromise) => setTimeout(resolvePromise, 1000));
  }
  if (!ready) throw new Error("Manual Editor API did not become ready.");
  const video = await upload(videoPath, "manual-source.mp4", "video/mp4");
  const audio = await upload(audioPath, "manual-music.wav", "audio/wav");
  if (video.kind !== "video" || audio.kind !== "audio" || !video.id || !audio.id) throw new Error("Uploaded media was not registered with usable asset IDs.");
  const listed = await fetch(`${baseUrl}/api/assets`);
  const listedAssets = (await listed.json() as { assets: Array<{ id: string }> }).assets;
  if (!listedAssets.some((asset) => asset.id === video.id) || !listedAssets.some((asset) => asset.id === audio.id)) throw new Error("Uploaded media is missing from the server asset library.");
  const timeline = createTimeline(30);
  const videoTrack = timeline.tracks.find((track) => track.kind === "video")!;
  const audioTrack = timeline.tracks.find((track) => track.kind === "audio")!;
  videoTrack.clips.push({ id: "manual-video-cut-a", assetId: video.id, kind: "video", startFrame: 0, durationFrames: 90, sourceStartFrame: 0, volume: 1, playbackRate: 1, opacity: 1 });
  videoTrack.clips.push({ id: "manual-video-cut-b", assetId: video.id, kind: "video", startFrame: 75, durationFrames: 105, sourceStartFrame: 75, volume: 1, playbackRate: 1, opacity: 1 });
  audioTrack.clips.push({ id: "manual-music", assetId: audio.id, kind: "audio", startFrame: 0, durationFrames: 180, sourceStartFrame: 0, volume: 0.25, playbackRate: 1, opacity: 1 });
  const projectResponse = await fetch(`${baseUrl}/api/projects`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: "Manual Editor Upload E2E", data: { timeline, assets: [video, audio] } }) });
  if (!projectResponse.ok) throw new Error(`Manual project save failed: ${await projectResponse.text()}`);
  const saved = await projectResponse.json() as { project: { id: string } };
  const reopenedResponse = await fetch(`${baseUrl}/api/projects/${saved.project.id}`);
  if (!reopenedResponse.ok) throw new Error("Manual project could not be reopened.");
  const reopened = await reopenedResponse.json() as { project: { data: { timeline: typeof timeline } } };
  const reopenedVideoTrack = reopened.project.data.timeline.tracks.find((track) => track.kind === "video");
  const reopenedAudioTrack = reopened.project.data.timeline.tracks.find((track) => track.kind === "audio");
  if (reopenedVideoTrack?.clips.length !== 2 || reopenedAudioTrack?.clips.length !== 1) throw new Error("Saved manual multi-track timeline did not survive project reopen.");
  const renderResponse = await fetch(`${baseUrl}/api/render`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({
    assetId: video.id, timeline, title: "Manual Editor", subtitle: "USER UPLOAD · MULTI-TRACK EDIT",
    styleId: "cinematic-documentary", aspectRatio: "16:9", captions: [{ text: "Manual editing from uploaded footage.", startFrame: 30, endFrame: 150 }],
    fontResourceId: "inter-bold", transitionResourceId: "remotion-fade", effectResourceId: "kinetic-title", lutId: "none",
    brief: { projectTitle: "Manual Editor Upload E2E", platform: "youtube", goal: "storytelling", audience: "general audience", targetDurationSeconds: 6, aspectRatio: "16:9", tone: "cinematic", pacing: "balanced", captions: "clean", music: "none", language: "en", mustKeep: [], mustAvoid: [], references: [] }
  }) });
  if (!renderResponse.ok) throw new Error(`Manual Editor render request failed: ${await renderResponse.text()}`);
  const { jobId } = await renderResponse.json() as { jobId: string };
  let job: { status: string; url?: string; error?: string } = { status: "queued" };
  for (let attempt = 0; attempt < 180; attempt++) {
    const response = await fetch(`${baseUrl}/api/renders/${jobId}`);
    job = await response.json() as typeof job;
    if (job.status === "completed" || job.status === "failed") break;
    await new Promise((resolvePromise) => setTimeout(resolvePromise, 1000));
  }
  if (job.status !== "completed" || !job.url) throw new Error(`Manual Editor export failed: ${job.error ?? job.status}`);
  const download = await fetch(new URL(job.url, baseUrl));
  if (!download.ok) throw new Error("Manual Editor MP4 download failed.");
  await writeFile(outputPath, Buffer.from(await download.arrayBuffer()));
  const size = (await stat(outputPath)).size;
  if (size < 20_000) throw new Error("Manual Editor MP4 is unexpectedly small.");
  const probe = await new Promise<string>((resolvePromise, reject) => {
    const child = spawn("ffprobe", ["-v", "error", "-show_entries", "stream=codec_name,codec_type,width,height,r_frame_rate", "-show_entries", "format=duration", "-of", "json", outputPath], { stdio: ["ignore", "pipe", "pipe"] });
    let output = ""; let stderr = "";
    child.stdout.setEncoding("utf8").on("data", (chunk: string) => output += chunk);
    child.stderr.setEncoding("utf8").on("data", (chunk: string) => stderr += chunk);
    child.on("error", reject);
    child.on("close", (code) => code === 0 ? resolvePromise(output) : reject(new Error(`FFprobe failed: ${stderr}`)));
  });
  const metadata = JSON.parse(probe) as { streams: Array<{ codec_name: string; codec_type: string; width?: number; height?: number; r_frame_rate?: string }>; format: { duration: string } };
  const stream = metadata.streams.find((item) => item.codec_type === "video");
  const audioStream = metadata.streams.find((item) => item.codec_type === "audio");
  if (stream?.codec_name !== "h264" || stream.width !== 1920 || stream.height !== 1080 || stream.r_frame_rate !== "30/1" || audioStream?.codec_name !== "aac" || Math.abs(Number(metadata.format.duration) - 6) > 0.2) throw new Error(`Manual Editor FFprobe acceptance failed: ${probe}`);
  await writeFile(`${outputPath}.ffprobe.json`, probe, "utf8");
  await run("ffmpeg", ["-v", "error", "-i", outputPath, "-f", "null", "-"]);
  process.stdout.write(`MANUAL EDITOR UPLOAD E2E PASSED: upload video + independent WAV → server asset registration → two video cuts + separate audio track → save/reopen → /api/render → downloadable H.264 1920x1080 MP4 + AAC, 6s, ${size} bytes; FFprobe and full decode passed. Artifact retained at ${outputPath}.\\n`);
} finally {
  if (server && server.exitCode === null) { server.kill("SIGTERM"); await new Promise((resolvePromise) => server!.once("exit", resolvePromise)); }
  await rm(tempDir, { recursive: true, force: true });
}
