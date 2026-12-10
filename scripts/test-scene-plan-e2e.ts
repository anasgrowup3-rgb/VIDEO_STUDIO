import { spawn } from "node:child_process";
import { mkdir, rm, stat, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { createScenePlan, createScriptFromPrompt, scenePlanToTimeline } from "../src/production/scene-plan";
import { createTimeline } from "../src/timeline/model";

const port = 3197;
const baseUrl = `http://127.0.0.1:${port}`;
const audioName = "scene-plan-e2e-audio.wav";
const audioPath = resolve("public/uploads", audioName);
let renderedFilePath = "";
let generatedAssetPath = "";
const projectsDir = await import("node:fs/promises").then(({ mkdtemp }) => mkdtemp(join(tmpdir(), "video-studio-scene-e2e-")));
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

try {
  await mkdir(resolve("public/uploads"), { recursive: true });
  await run("ffmpeg", ["-hide_banner", "-y", "-f", "lavfi", "-i", "sine=frequency=440:sample_rate=48000:duration=8", "-c:a", "pcm_s16le", audioPath]);
  const prompt = "Explain what a productivity application does, who needs it, and where viewers can find more useful applications in our Telegram channel APP M.";
  const draft = createScriptFromPrompt(prompt);
  const script = draft.script;
  const scenePlan = createScenePlan({ script, targetDurationSeconds: 8, styleId: "3d-explainer", hookId: "hook-open-loop", fps: 30 });
  if (scenePlan.scenes.length < 4 || scenePlan.scenes.some((scene) => !scene.cameraDirection)) throw new Error("Prompt did not produce a structured 3D Explainer Scene Plan.");

  process.env.PORT = String(port);
  process.env.VIDEO_STUDIO_PROJECTS_DIR = projectsDir;
  server = spawn(process.execPath, ["node_modules/tsx/dist/cli.mjs", "server/index.ts"], { env: process.env, stdio: ["ignore", "ignore", "pipe"] });
  let serverStderr = "";
  server.stderr?.setEncoding("utf8").on("data", (chunk: string) => serverStderr += chunk);
  server.on("error", (error) => { serverStderr += error.message; });
  let ready = false;
  for (let attempt = 0; attempt < 90; attempt++) {
    if (server.exitCode !== null) throw new Error(`Render API exited before becoming ready (code ${server.exitCode}): ${serverStderr.slice(-5000)}`);
    try { const response = await fetch(`${baseUrl}/api/health`); if (response.ok) { ready = true; break; } } catch { /* server still starting */ }
    await new Promise((resolvePromise) => setTimeout(resolvePromise, 1000));
  }
  if (!ready) throw new Error("Render API did not become ready.");

  const visualResponse = await fetch(`${baseUrl}/api/production/visual-assets`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ scenePlan, aspectRatio: "9:16" }) });
  if (!visualResponse.ok) throw new Error(`3D visual asset generation failed: ${await visualResponse.text()}`);
  const visualResult = await visualResponse.json() as { asset: { id: string; path: string; url: string; kind: string; durationSeconds: number; width: number; height: number; fps: number }; renderer: string };
  const asset = visualResult.asset;
  if (asset.kind !== "video" || asset.width !== 1080 || asset.height !== 1920 || asset.fps !== 30 || Math.abs(asset.durationSeconds - 8) > 0.15) throw new Error("Generated 3D source asset metadata is invalid.");
  const uploadPath = resolve("public/uploads", asset.id);
  generatedAssetPath = uploadPath;
  const sourceProbeProcess = spawn("ffprobe", ["-v", "error", "-show_entries", "stream=codec_name,codec_type,width,height,r_frame_rate", "-show_entries", "format=duration", "-of", "json", uploadPath], { stdio: ["ignore", "pipe", "pipe"] });
  let sourceProbeJson = "";
  await new Promise<void>((resolvePromise, reject) => { sourceProbeProcess.stdout.setEncoding("utf8").on("data", (chunk: string) => sourceProbeJson += chunk); sourceProbeProcess.on("error", reject); sourceProbeProcess.on("close", (code) => code === 0 ? resolvePromise() : reject(new Error("FFprobe failed on generated 3D source asset."))); });
  const sourceProbe = JSON.parse(sourceProbeJson) as { streams: Array<{ codec_type: string; codec_name: string; width?: number; height?: number; r_frame_rate?: string }>; format: { duration: string } };
  const sourceVideo = sourceProbe.streams.find((stream) => stream.codec_type === "video");
  if (sourceVideo?.codec_name !== "h264" || sourceVideo.width !== 1080 || sourceVideo.height !== 1920 || sourceVideo.r_frame_rate !== "30/1" || Math.abs(Number(sourceProbe.format.duration) - 8) > 0.15) throw new Error(`Generated 3D asset failed FFprobe: ${sourceProbeJson}`);

  const initialTimeline = createTimeline(30);
  initialTimeline.tracks.find((track) => track.kind === "audio")!.clips.push({ id: "e2e-music", assetId: audioName, kind: "audio", startFrame: 0, durationFrames: 240, sourceStartFrame: 0, volume: 0.2, playbackRate: 1, opacity: 1 });
  const timeline = scenePlanToTimeline(scenePlan, initialTimeline, asset);
  if (scenePlan.scenes.length < 4 || timeline.tracks[0]!.clips.length !== scenePlan.scenes.length) throw new Error("Scene Plan was not converted into the existing timeline.");

  const saveResponse = await fetch(`${baseUrl}/api/projects`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: "Russian Scene Plan E2E", data: { prompt, script, scenePlan, timeline, asset } }) });
  if (!saveResponse.ok) throw new Error(`Project save failed: ${await saveResponse.text()}`);
  const saved = await saveResponse.json() as { project: { id: string; data: { scenePlan: typeof scenePlan; timeline: typeof timeline } } };
  const openResponse = await fetch(`${baseUrl}/api/projects/${saved.project.id}`);
  if (!openResponse.ok) throw new Error("Saved project could not be reopened.");
  const reopened = await openResponse.json() as { project: { data: { scenePlan: typeof scenePlan; timeline: typeof timeline } } };
  if (reopened.project.data.scenePlan.scenes.length !== scenePlan.scenes.length || reopened.project.data.timeline.tracks[0]!.clips.length !== timeline.tracks[0]!.clips.length || reopened.project.data.timeline.tracks[1]!.clips.length !== 1) throw new Error("Reopened project data does not match the saved Scene Plan, video timeline and independent audio track.");

  const captions = scenePlan.scenes.reduce<Array<{ text: string; startFrame: number; endFrame: number }>>((items, scene) => {
    const startFrame = items.length ? items[items.length - 1]!.endFrame : 0;
    items.push({ text: scene.onScreenText, startFrame, endFrame: startFrame + scene.durationFrames });
    return items;
  }, []);
  const renderResponse = await fetch(`${baseUrl}/api/render`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({
    assetId: asset.id,
    timeline,
    title: "",
    subtitle: "",
    styleId: scenePlan.styleId,
    aspectRatio: "9:16",
    trimStartSeconds: 0,
    trimEndSeconds: 8,
    captions,
    fontResourceId: "inter-bold",
    transitionResourceId: "remotion-fade",
    effectResourceId: "kinetic-title",
    lutId: "none",
    brief: { projectTitle: "Russian Scene Plan E2E", platform: "tiktok", goal: "storytelling", audience: "general audience", targetDurationSeconds: 8, aspectRatio: "9:16", tone: "cinematic", pacing: "slow", captions: "clean", music: "none", language: "ru", mustKeep: [], mustAvoid: [], references: [] }
  }) });
  if (!renderResponse.ok) throw new Error(`Existing render API rejected the asset/timeline: ${await renderResponse.text()}`);
  const { jobId } = await renderResponse.json() as { jobId: string };
  let renderJob: { status: string; url?: string; error?: string } = { status: "queued" };
  for (let attempt = 0; attempt < 180; attempt++) {
    const response = await fetch(`${baseUrl}/api/renders/${jobId}`);
    renderJob = await response.json() as typeof renderJob;
    if (renderJob.status === "completed" || renderJob.status === "failed") break;
    await new Promise((resolvePromise) => setTimeout(resolvePromise, 1000));
  }
  if (renderJob.status !== "completed" || !renderJob.url) throw new Error(`Render failed: ${renderJob.error ?? renderJob.status}`);
  const videoResponse = await fetch(new URL(renderJob.url, baseUrl));
  if (!videoResponse.ok) throw new Error("Rendered MP4 could not be downloaded from the existing render API.");
  const outputPath = resolve("out/one-prompt-3d-explainer-e2e.mp4");
  renderedFilePath = resolve("renders", `${jobId}.mp4`);
  await mkdir(resolve("out"), { recursive: true });
  await writeFile(outputPath, Buffer.from(await videoResponse.arrayBuffer()));
  const outputStats = await stat(outputPath);
  if (outputStats.size < 10_000) throw new Error("Rendered MP4 is unexpectedly small.");
  const probePath = outputPath + ".ffprobe.json";
  const probeProcess = spawn("ffprobe", ["-v", "error", "-show_entries", "stream=codec_name,codec_type,width,height,r_frame_rate", "-show_entries", "format=duration", "-of", "json", outputPath], { stdio: ["ignore", "pipe", "pipe"] });
  let probeJson = "";
  await new Promise<void>((resolvePromise, reject) => { probeProcess.stdout.setEncoding("utf8").on("data", (chunk: string) => probeJson += chunk); probeProcess.on("error", reject); probeProcess.on("close", (code) => code === 0 ? resolvePromise() : reject(new Error("FFprobe failed on rendered output."))); });
  await writeFile(probePath, probeJson, "utf8");
  const probe = JSON.parse(probeJson) as { streams: Array<{ codec_name: string; codec_type: string; width?: number; height?: number; r_frame_rate?: string }>; format: { duration: string } };
  const video = probe.streams.find((stream) => stream.codec_type === "video");
  const audio = probe.streams.find((stream) => stream.codec_type === "audio");
  if (video?.codec_name !== "h264" || video.width !== 1080 || video.height !== 1920 || video.r_frame_rate !== "30/1" || audio?.codec_name !== "aac" || Math.abs(Number(probe.format.duration) - 8) > 0.15) {
    throw new Error(`FFprobe validation failed: ${probeJson}`);
  }
  await run("ffmpeg", ["-v", "error", "-i", outputPath, "-f", "null", "-"]);
  process.stdout.write(`One-prompt 3D Explainer E2E passed: Russian prompt → script → ${scenePlan.scenes.length} scenes → local voxel studio asset → existing multi-track timeline → save/reopen → /api/render with real assetId → H.264 1080x1920 30fps + AAC ${Number(probe.format.duration).toFixed(2)}s (${outputStats.size} bytes). Procedural scene is a working prototype, not a claim of reference-level professional quality.\n`);
} finally {
  if (server && server.exitCode === null) { server.kill("SIGTERM"); await new Promise((resolvePromise) => server!.once("exit", resolvePromise)); }
  await rm(audioPath, { force: true });
  if (generatedAssetPath) await rm(generatedAssetPath, { force: true });
  if (renderedFilePath) await rm(renderedFilePath, { force: true });
  await rm(projectsDir, { recursive: true, force: true });
}
