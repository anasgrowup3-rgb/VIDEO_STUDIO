import express from "express";
import multer from "multer";
import { randomUUID } from "node:crypto";
import { copyFile, mkdir, readFile, readdir, rename, stat, unlink, writeFile } from "node:fs/promises";
import { basename, extname, join, resolve } from "node:path";
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
import { z } from "zod";
import { createEditBrief } from "../src/interview";
import { createEditPlan } from "../src/planning";
import { resolveResourceApplication } from "../src/assets/apply-resource";
import { findResources, RESOURCE_REGISTRY, type StudioResource } from "../src/assets/registry";
import { getStyle } from "../src/styles/library";
import { checkFfmpegAvailability, probeMedia } from "../src/media/probe";
import { applyLutToVideo, LUT_PRESETS } from "../src/media/lut";
import { detectSceneChanges, detectSilence } from "../src/media/analyze";
import { checkWhisperAvailability, transcribeMedia } from "../src/media/transcribe";
import type { MediaAnalysis } from "../src/domain";
import type { EditorVideoProps } from "../src/remotion/EditorVideo";
import type { ProjectShowcaseProps } from "../src/remotion/ProjectShowcase";
import { ShowcaseResearchRequestSchema, createShowcaseBeats, researchShowcaseProject } from "../src/showcase/research";
import { TimelineSchema, timelineDurationFrames } from "../src/timeline/model";
import { getOpusMotionInfo, getOpusMotionStats, renderOpusMotion, searchOpusMotions } from "../src/assets/opus-motion";
import { getProject, listProjects, saveProject } from "../src/projects/store";
import { ScenePlanSchema } from "../src/production/scene-plan";
import type { ThreeDExplainerProps } from "../src/remotion/ThreeDExplainer";

const PORT = Number(process.env.PORT ?? 3001);
const PUBLIC_DIR = resolve("public");
const UPLOAD_DIR = join(PUBLIC_DIR, "uploads");
const OUTPUT_DIR = resolve("renders");
await Promise.all([mkdir(UPLOAD_DIR, { recursive: true }), mkdir(OUTPUT_DIR, { recursive: true })]);

async function syncMediaToRemotionPublic(sourcePath: string, relativePath: string): Promise<void> {
  if (!serveUrl) throw new Error("Remotion bundle is not ready.");
  const bundledPath = join(serveUrl, "public", relativePath);
  await mkdir(join(bundledPath, ".."), { recursive: true });
  await copyFile(sourcePath, bundledPath);
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOAD_DIR),
  filename: (_req, file, cb) => cb(null, `${randomUUID()}${extname(file.originalname).toLowerCase()}`)
});
const allowedExtensions = new Set([".mp4", ".mov", ".m4v", ".webm", ".mp3", ".wav", ".ogg", ".m4a", ".aac", ".png", ".jpg", ".jpeg", ".webp"]);
const allowedImageExtensions = new Set([".png", ".jpg", ".jpeg", ".webp"]);
const allowedAudioExtensions = new Set([".mp3", ".wav", ".ogg", ".m4a", ".aac"]);
const upload = multer({
  storage,
  limits: { fileSize: 1024 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!allowedExtensions.has(extname(file.originalname).toLowerCase())) return cb(new Error("Unsupported media extension."));
    if (!file.mimetype.startsWith("video/") && !file.mimetype.startsWith("audio/") && !file.mimetype.startsWith("image/")) return cb(new Error("Only video, audio and image uploads are accepted."));
    cb(null, true);
  }
});
const showcaseImageUpload = multer({
  storage,
  limits: { fileSize: 20 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!file.mimetype.startsWith("image/") || !allowedImageExtensions.has(extname(file.originalname).toLowerCase())) return cb(new Error("Project Showcase accepts PNG, JPG and WebP screenshots only."));
    cb(null, true);
  }
});

type Job = { status: "queued" | "rendering" | "completed" | "failed"; progress: number; url?: string; error?: string; plan?: unknown };
const jobs = new Map<string, Job>();
const JOBS_FILE = join(OUTPUT_DIR, "jobs.json");
let persistenceQueue: Promise<void> = Promise.resolve();
let serveUrl = "";

function persistJobs(): Promise<void> {
  persistenceQueue = persistenceQueue.then(async () => {
    const temporaryPath = JOBS_FILE + ".tmp";
    await writeFile(temporaryPath, JSON.stringify([...jobs.entries()], null, 2), "utf8");
    await rename(temporaryPath, JOBS_FILE);
  }).catch((error: unknown) => {
    process.stderr.write(`Could not persist render jobs: ${error instanceof Error ? error.message : String(error)}\\n`);
  });
  return persistenceQueue;
}

async function restoreJobs(): Promise<void> {
  let entries: unknown;
  try {
    entries = JSON.parse(await readFile(JOBS_FILE, "utf8"));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return;
    throw error;
  }
  if (!Array.isArray(entries)) return;
  for (const entry of entries) {
    if (!Array.isArray(entry) || typeof entry[0] !== "string" || !/^[a-f0-9-]{36}$/i.test(entry[0])) continue;
    const [id, candidate] = entry as [string, Job];
    if (!candidate || !["queued", "rendering", "completed", "failed"].includes(candidate.status)) continue;
    const restored: Job = { ...candidate };
    if (restored.status === "queued" || restored.status === "rendering") {
      restored.status = "failed";
      restored.error = "Render was interrupted by a server restart. Start a new render to continue.";
    } else if (restored.status === "completed") {
      try { await stat(join(OUTPUT_DIR, `${id}.mp4`)); }
      catch { restored.status = "failed"; restored.progress = 0; restored.error = "The rendered MP4 is no longer available. Start a new render."; delete restored.url; }
    }
    jobs.set(id, restored);
  }
  await persistJobs();
}

await restoreJobs();

const RenderSchema = z.object({
  assetId: z.string().min(1),
  title: z.string().max(300).default(""),
  subtitle: z.string().max(300).default(""),
  styleId: z.string().default("cinematic-documentary"),
  audioResourceId: z.string().optional(),
  fontResourceId: z.string().default("inter-bold"),
  transitionResourceId: z.string().default("remotion-fade"),
  effectResourceId: z.string().default("kinetic-title"),
  lutId: z.enum(["none", "cinematic-neutral", "warm-film", "teal-orange"]).default("none"),
  templateResourceId: z.string().optional(),
  aspectRatio: z.enum(["9:16", "16:9", "1:1", "4:5"]).default("16:9"),
  trimStartSeconds: z.number().min(0).default(0),
  trimEndSeconds: z.number().positive().optional(),
  captions: z.array(z.object({ text: z.string().min(1).max(300), startFrame: z.number().int().min(0), endFrame: z.number().int().positive() })).default([]),
  timeline: TimelineSchema.optional(),
  analysis: z.object({ sceneChanges: z.array(z.object({ timeSeconds: z.number(), score: z.number().optional() })), silences: z.array(z.object({ startSeconds: z.number(), endSeconds: z.number() })), analyzedAt: z.string(), engine: z.literal("FFmpeg") }).optional(),
  brief: z.unknown().optional(),
  opusMotionId: z.string().regex(/^[a-z0-9][a-z0-9-]{0,100}$/).optional(),
  opusMotionProps: z.record(z.string(), z.unknown()).optional(),
  opusMotionStyle: z.string().max(80).optional(),
  opusMotionMode: z.enum(["overlay", "replace"]).default("overlay"),
  opusMotionOpacity: z.number().min(0).max(1).default(0.85)
});

const dimensions: Record<string, [number, number]> = {
  "9:16": [1080, 1920], "16:9": [1920, 1080], "1:1": [1080, 1080], "4:5": [1080, 1350]
};

const app = express();
app.use(express.json({ limit: "2mb" }));
app.use("/uploads", express.static(UPLOAD_DIR));
app.use("/renders", express.static(OUTPUT_DIR));

app.get("/api/projects", async (_req, res) => {
  res.json({ projects: await listProjects() });
});

app.post("/api/projects", async (req, res) => {
  try {
    const project = await saveProject(undefined, req.body);
    res.status(201).json({ project });
  } catch (error) {
    res.status(400).json({ error: error instanceof Error ? error.message : "Project could not be saved." });
  }
});

app.get("/api/projects/:id", async (req, res) => {
  try {
    const project = await getProject(req.params.id);
    if (!project) return res.status(404).json({ error: "Project not found." });
    res.json({ project });
  } catch (error) {
    res.status(400).json({ error: error instanceof Error ? error.message : "Project could not be loaded." });
  }
});

app.put("/api/projects/:id", async (req, res) => {
  try {
    const project = await saveProject(req.params.id, req.body);
    res.json({ project });
  } catch (error) {
    res.status(400).json({ error: error instanceof Error ? error.message : "Project could not be saved." });
  }
});

app.get("/api/health", async (_req, res) => {
  const [ffmpeg, whisper] = await Promise.all([checkFfmpegAvailability(), checkWhisperAvailability()]);
  res.json({ status: "ok", ffmpeg, whisper, remotionBundle: Boolean(serveUrl) });
});

app.post("/api/resources/opus/preview", async (req, res) => {
  const schema = z.object({
    id: z.string().regex(/^[a-z0-9][a-z0-9-]{0,100}$/),
    props: z.record(z.string(), z.unknown()).default({}),
    mode: z.enum(["overlay", "replace"]).default("overlay"),
    aspectRatio: z.enum(["9:16", "16:9", "1:1", "4:5"]).default("9:16"),
    style: z.string().max(80).optional()
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid motion preview request." });
  try {
    const input = parsed.data;
    const info = await getOpusMotionInfo(input.id);
    if (input.mode === "overlay" && !info.overlayProps) return res.status(400).json({ error: "This motion does not support a transparent overlay." });
    const extension = input.mode === "overlay" ? "webm" : "mp4";
    const filename = `${randomUUID()}.${extension}`;
    const assetPath = `generated/previews/${filename}`;
    await renderOpusMotion({
      id: input.id,
      props: input.props,
      format: input.aspectRatio === "16:9" ? "landscape" : input.aspectRatio === "1:1" ? "square" : "portrait",
      fps: 30,
      frames: 90,
      style: input.style,
      alpha: input.mode === "overlay",
      outputPath: join(PUBLIC_DIR, assetPath)
    });
    res.status(201).json({ id: input.id, assetPath, url: `/${assetPath}`, mode: input.mode, durationSeconds: 3 });
  } catch (error) {
    res.status(422).json({ error: error instanceof Error ? error.message : "Opus Motion preview render failed." });
  }
});

app.get("/api/resources/opus", async (req, res) => {
  try {
    const query = String(req.query.query ?? "");
    const limit = Number(req.query.limit ?? 12);
    const results = await searchOpusMotions(query, limit);
    res.json({ source: "Opus Motion Library", total: results.length, stats: getOpusMotionStats(), results });
  } catch (error) {
    res.status(422).json({ error: error instanceof Error ? error.message : "Opus Motion search failed." });
  }
});

app.get("/api/resources", (req, res) => {
  const query = String(req.query.query ?? "");
  const requested = String(req.query.category ?? "");
  const categories = ["font", "template", "transition", "text-effect", "audio", "3d", "style", "motion-effect"];
  const category = categories.includes(requested) ? requested as StudioResource["category"] : undefined;
  const resources = findResources(query, category);
  const opusStats = getOpusMotionStats();
  res.json({ total: resources.length, librarySize: RESOURCE_REGISTRY.length + opusStats.total, localLibrarySize: RESOURCE_REGISTRY.length, opusStats, resources });
});

app.post("/api/resources/apply", (req, res) => {
  const resourceId = z.string().min(1).parse(req.body?.resourceId);
  const resource = findResources("").find((item) => item.id === resourceId);
  if (!resource) return res.status(404).json({ error: "Resource not found." });
  const application = resolveResourceApplication(resourceId);
  const descriptor = application.kind === "component"
    ? { kind: application.kind, componentName: application.component.displayName ?? application.component.name ?? resource.name }
    : application.kind === "transition"
      ? { kind: application.kind, transitionId: resourceId }
      : application;
  res.json({ resource, application: descriptor });
});

app.post("/api/assets", upload.single("file"), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: "No media file was uploaded." });
  if (req.file.mimetype.startsWith("image/")) { await unlink(req.file.path).catch(() => undefined); return res.status(400).json({ error: "Use the Project Showcase image upload for screenshots." }); }
  try {
    const asset = await probeMedia(req.file.path, req.file.filename);
    await syncMediaToRemotionPublic(req.file.path, `uploads/${req.file.filename}`);
    res.status(201).json({ asset: { ...asset, url: `/uploads/${req.file.filename}`, path: `uploads/${req.file.filename}` } });
  } catch (error) {
    await unlink(req.file.path).catch(() => undefined);
    res.status(422).json({ error: error instanceof Error ? error.message : "Could not inspect uploaded media." });
  }
});

app.get("/api/assets", async (_req, res) => {
  const files = (await readdir(UPLOAD_DIR)).filter((filename) => !allowedImageExtensions.has(extname(filename).toLowerCase()));
  const assets = await Promise.all(files.map(async (filename) => {
    try {
      const asset = await probeMedia(join(UPLOAD_DIR, filename), filename);
      return { ...asset, path: `uploads/${filename}`, url: `/uploads/${filename}` };
    } catch { return null; }
  }));
  res.json({ assets: assets.filter(Boolean) });
});

app.post("/api/showcase/assets", showcaseImageUpload.single("file"), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: "No screenshot was uploaded." });
  if (req.file.size > 20 * 1024 * 1024 || !req.file.mimetype.startsWith("image/") || !allowedImageExtensions.has(extname(req.file.originalname).toLowerCase())) {
    await unlink(req.file.path).catch(() => undefined);
    return res.status(400).json({ error: "Project Showcase accepts PNG, JPG and WebP screenshots." });
  }
  try {
    const image = await probeMedia(req.file.path, req.file.filename);
    res.status(201).json({ asset: { ...image, kind: "image", url: `/uploads/${req.file.filename}`, path: `uploads/${req.file.filename}` } });
  } catch (error) {
    await unlink(req.file.path).catch(() => undefined);
    res.status(422).json({ error: error instanceof Error ? error.message : "Could not inspect screenshot." });
  }
});

app.post("/api/showcase/research", async (req, res) => {
  const parsed = ShowcaseResearchRequestSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid project research request." });
  try {
    const research = await researchShowcaseProject(parsed.data.url);
    const beats = createShowcaseBeats(research, parsed.data.durationSeconds);
    res.json({ research, beats, generationMode: "metadata-and-rules-based", requiresClaimReview: true });
  } catch (error) {
    res.status(422).json({ error: error instanceof Error ? error.message : "Project research failed." });
  }
});

app.post("/api/showcase/render", async (req, res) => {
  const schema = z.object({
    projectName: z.string().trim().min(1).max(100),
    tagline: z.string().trim().min(1).max(180),
    description: z.string().trim().min(1).max(600),
    features: z.array(z.string().trim().min(1).max(140)).min(1).max(5),
    sourceUrl: z.string().url().max(2048),
    screenshotIds: z.array(z.string().min(1).max(255)).max(4).default([]),
    audioPath: z.string().max(300).default(""),
    aspectRatio: z.enum(["9:16", "16:9", "1:1", "4:5"]).default("9:16"),
    durationSeconds: z.number().int().min(15).max(45).default(24),
    accentColor: z.string().regex(/^#[0-9a-fA-F]{6}$/).default("#8bb8ff")
  }).strict();
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid showcase render request." });
  const input = parsed.data;
  const screenshotPaths: string[] = [];
  for (const id of input.screenshotIds) {
    if (basename(id) !== id || !allowedImageExtensions.has(extname(id).toLowerCase())) return res.status(400).json({ error: "Invalid screenshot identifier." });
    try { await stat(join(UPLOAD_DIR, id)); } catch { return res.status(404).json({ error: `Screenshot not found: ${id}` }); }
    screenshotPaths.push(`uploads/${id}`);
  }
  let audioPath = "";
  if (input.audioPath) {
    const normalized = input.audioPath.replace(/\\/g, "/");
    const resolvedAudio = resolve(PUBLIC_DIR, normalized);
    if (!resolvedAudio.startsWith(`${PUBLIC_DIR}/`) || !allowedAudioExtensions.has(extname(normalized).toLowerCase())) return res.status(400).json({ error: "Invalid showcase audio path." });
    try {
      const audioInfo = await probeMedia(resolvedAudio, normalized);
      if (audioInfo.kind !== "audio") return res.status(400).json({ error: "Showcase music must be an audio file." });
    } catch { return res.status(404).json({ error: "Showcase audio file not found or invalid." }); }
    audioPath = normalized;
  }
  const [outputWidth, outputHeight] = dimensions[input.aspectRatio];
  const fps = 30;
  const props: ProjectShowcaseProps = {
    projectName: input.projectName, tagline: input.tagline, description: input.description, features: input.features,
    sourceUrl: input.sourceUrl, screenshotPaths, audioPath, accentColor: input.accentColor,
    durationSeconds: input.durationSeconds, outputWidth, outputHeight, fps
  };
  const jobId = randomUUID();
  const outputLocation = join(OUTPUT_DIR, `${jobId}.mp4`);
  jobs.set(jobId, { status: "queued", progress: 0 });
  res.status(202).json({ jobId });
  void (async () => {
    const job = jobs.get(jobId)!;
    try {
      job.status = "rendering";
      await persistJobs();
      const composition = await selectComposition({ serveUrl, id: "ProjectShowcase", inputProps: props });
      await renderMedia({
        composition, serveUrl, codec: "h264", outputLocation, inputProps: props,
        chromiumOptions: { gl: "swangle", features: { CanvasDrawElement: true } },
        timeoutInMilliseconds: 10 * 60 * 1000,
        onProgress: ({ progress }) => { const previous = Math.floor(job.progress * 20); job.progress = progress; if (Math.floor(progress * 20) > previous) void persistJobs(); }
      });
      const rendered = await probeMedia(outputLocation, `${jobId}.mp4`);
      if (rendered.kind !== "video" || rendered.width !== outputWidth || rendered.height !== outputHeight || (rendered.durationSeconds ?? 0) < input.durationSeconds - 0.2) throw new Error("Showcase export failed ffprobe validation.");
      job.status = "completed";
      job.progress = 1;
      job.url = `/renders/${jobId}.mp4`;
    } catch (error) {
      job.status = "failed";
      job.error = error instanceof Error ? error.message : "Project Showcase render failed.";
    }
  })();
});

app.post("/api/assets/:id/analyze", async (req, res) => {
  const filename = basename(req.params.id);
  if (filename !== req.params.id) return res.status(400).json({ error: "Invalid asset identifier." });
  const sourcePath = join(UPLOAD_DIR, filename);
  try {
    const asset = await probeMedia(sourcePath, filename);
    if (asset.kind !== "video") return res.status(400).json({ error: "Scene and silence analysis requires a video source." });
    const [sceneChanges, silences] = await Promise.all([detectSceneChanges(sourcePath), detectSilence(sourcePath)]);
    const analysis: MediaAnalysis = { sceneChanges, silences, analyzedAt: new Date().toISOString(), engine: "FFmpeg" };
    res.json({ asset, analysis });
  } catch (error) {
    res.status(422).json({ error: error instanceof Error ? error.message : "Media analysis failed." });
  }
});

app.post("/api/assets/:id/transcribe", async (req, res) => {
  const filename = basename(req.params.id);
  if (filename !== req.params.id) return res.status(400).json({ error: "Invalid asset identifier." });
  const language = typeof req.body?.language === "string" ? req.body.language : "auto";
  const sourcePath = join(UPLOAD_DIR, filename);
  try {
    const asset = await probeMedia(sourcePath, filename);
    if (asset.kind !== "video" && asset.kind !== "audio") return res.status(400).json({ error: "Transcription requires video or audio media." });
    if (asset.kind === "video" && !asset.hasAudio) return res.status(400).json({ error: "This video has no audio stream to transcribe." });
    const availability = await checkWhisperAvailability();
    if (!availability.available) return res.status(503).json({ error: availability.reason ?? "Local Whisper is not configured.", availability });
    const transcript = await transcribeMedia(sourcePath, language);
    res.json({ asset, ...transcript });
  } catch (error) {
    res.status(422).json({ error: error instanceof Error ? error.message : "Speech transcription failed." });
  }
});

app.post("/api/plans", async (req, res) => {
  const brief = createEditBrief(req.body?.brief);
  const plan = createEditPlan(brief, Array.isArray(req.body?.assets) ? req.body.assets : [], req.body?.analysis as MediaAnalysis | undefined);
  let opusSuggestions: Awaited<ReturnType<typeof searchOpusMotions>> = [];
  try {
    opusSuggestions = await searchOpusMotions(`${brief.goal} ${brief.platform} ${brief.tone} ${brief.pacing} ${brief.audience}`, 6);
  } catch {
    // Keep edit planning available when the optional upstream catalog cannot be reached.
  }
  res.json({ brief, plan, opusSuggestions, opusStats: getOpusMotionStats() });
});

app.post("/api/production/visual-assets", async (req, res) => {
  const parsed = z.object({
    scenePlan: ScenePlanSchema,
    aspectRatio: z.enum(["9:16", "16:9", "1:1", "4:5"]).default("9:16")
  }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid visual production request." });
  const { scenePlan, aspectRatio } = parsed.data;
  const style = getStyle(scenePlan.styleId);
  if (style?.production?.sceneRenderer !== "three-d-explainer") {
    return res.status(400).json({ error: "This visual renderer is available only for the 3D Explainer style. Other styles require footage or their own verified renderer." });
  }
  const [outputWidth, outputHeight] = dimensions[aspectRatio];
  const filename = `generated-3d-${randomUUID()}.mp4`;
  const outputLocation = join(UPLOAD_DIR, filename);
  const props: ThreeDExplainerProps = {
    scenes: scenePlan.scenes.map((scene) => ({
      id: scene.id, index: scene.index, purpose: scene.purpose, onScreenText: scene.onScreenText,
      narration: scene.narration, durationFrames: scene.durationFrames
    })),
    outputWidth, outputHeight, fps: scenePlan.fps, showTextOverlays: false
  };
  try {
    const composition = await selectComposition({ serveUrl, id: "ThreeDExplainer", inputProps: props });
    await renderMedia({
      composition, serveUrl, codec: "h264", outputLocation, inputProps: props,
      chromiumOptions: { gl: "swangle", features: { CanvasDrawElement: true } },
      timeoutInMilliseconds: 10 * 60 * 1000
    });
    const info = await probeMedia(outputLocation, filename);
    await syncMediaToRemotionPublic(outputLocation, `uploads/${filename}`);
    const expectedDuration = scenePlan.scenes.reduce((sum, scene) => sum + scene.durationFrames, 0) / scenePlan.fps;
    if (info.kind !== "video" || info.width !== outputWidth || info.height !== outputHeight || Math.abs((info.durationSeconds ?? 0) - expectedDuration) > 0.15) {
      await unlink(outputLocation).catch(() => undefined);
      throw new Error("Generated 3D visual asset failed FFprobe validation.");
    }
    res.status(201).json({ asset: { id: filename, path: `uploads/${filename}`, url: `/uploads/${filename}`, kind: "video", durationSeconds: info.durationSeconds, width: info.width, height: info.height, fps: info.fps ?? scenePlan.fps }, renderer: "local-remotion-threejs", provider: "procedural-3d-assets-not-generative-ai" });
  } catch (error) {
    await unlink(outputLocation).catch(() => undefined);
    res.status(422).json({ error: error instanceof Error ? error.message : "3D visual asset generation failed." });
  }
});

app.post("/api/render", async (req, res) => {
  const parsed = RenderSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid render request." });
  const input = parsed.data;
  let opusMotionInfo: Awaited<ReturnType<typeof getOpusMotionInfo>> | undefined;
  if (input.opusMotionId) {
    try { opusMotionInfo = await getOpusMotionInfo(input.opusMotionId); }
    catch (error) { return res.status(422).json({ error: error instanceof Error ? error.message : "Opus Motion resource is unavailable." }); }
    if (input.opusMotionMode === "overlay" && !opusMotionInfo.overlayProps) {
      return res.status(400).json({ error: `Motion "${input.opusMotionId}" cannot render with transparency. Select replace mode or an overlay-capable motion.` });
    }
  }
  const filename = basename(input.assetId);
  if (filename !== input.assetId) return res.status(400).json({ error: "Invalid asset identifier." });
  const sourcePath = join(UPLOAD_DIR, filename);
  let sourceInfo: Awaited<ReturnType<typeof probeMedia>>;
  try { sourceInfo = await probeMedia(sourcePath, filename); }
  catch { return res.status(404).json({ error: "Uploaded source media was not found or could not be inspected." }); }
  if (sourceInfo.kind !== "video" || allowedImageExtensions.has(extname(filename).toLowerCase())) return res.status(400).json({ error: "The editor render currently requires a video source." });
  const trimStart = input.timeline ? 0 : input.trimStartSeconds;
  const trimEnd = input.timeline ? timelineDurationFrames(input.timeline) / input.timeline.fps : input.trimEndSeconds ?? sourceInfo.durationSeconds ?? 30;
  if (!input.timeline && (trimStart >= trimEnd || (sourceInfo.durationSeconds && trimEnd > sourceInfo.durationSeconds + 0.05))) {
    return res.status(400).json({ error: "Trim range is outside the source clip." });
  }
  if (input.timeline) {
    if (!input.timeline.tracks.some((track) => track.kind === "video" && !track.muted && track.clips.length > 0)) return res.status(400).json({ error: "Timeline needs at least one active video clip." });
    if (input.timeline.fps !== (sourceInfo.fps && sourceInfo.fps > 0 ? Math.min(60, Math.max(24, Math.round(sourceInfo.fps))) : 30)) return res.status(400).json({ error: "Timeline FPS must match the source render FPS." });
    for (const track of input.timeline.tracks) for (const clip of track.clips) {
      if (basename(clip.assetId) !== clip.assetId || !allowedExtensions.has(extname(clip.assetId).toLowerCase()) || allowedImageExtensions.has(extname(clip.assetId).toLowerCase())) return res.status(400).json({ error: "Timeline contains an invalid media asset identifier." });
      try {
        const clipInfo = await probeMedia(join(UPLOAD_DIR, clip.assetId), clip.assetId);
        if (clipInfo.kind !== clip.kind) return res.status(400).json({ error: `Timeline clip ${clip.id} media type does not match its track.` });
        const requiredSourceSeconds = clip.sourceStartFrame / input.timeline.fps + (clip.durationFrames * clip.playbackRate) / input.timeline.fps;
        if (clipInfo.durationSeconds && requiredSourceSeconds > clipInfo.durationSeconds + 0.05) return res.status(400).json({ error: `Timeline clip ${clip.id} exceeds its source media duration.` });
      } catch (error) {
        if (error instanceof Error && error.message.startsWith("Timeline clip")) return res.status(400).json({ error: error.message });
        return res.status(404).json({ error: `Timeline media asset not found or invalid: ${clip.assetId}` });
      }
    }
  }
  const [outputWidth, outputHeight] = dimensions[input.aspectRatio];
  const fps = sourceInfo.fps && sourceInfo.fps > 0 ? Math.min(60, Math.max(24, Math.round(sourceInfo.fps))) : 30;
  let audioPath = "";
  const fontApplication = resolveResourceApplication(input.fontResourceId);
  const transitionApplication = resolveResourceApplication(input.transitionResourceId);
  const effectApplication = resolveResourceApplication(input.effectResourceId);
  const effectResource = findResources("").find((resource) => resource.id === input.effectResourceId);
  if (fontApplication.kind !== "font" || transitionApplication.kind !== "transition" || effectApplication.kind !== "component" || effectResource?.category !== "text-effect") {
    return res.status(400).json({ error: "Selected font, transition or effect has an incompatible resource type." });
  }
  let templateCompositionId: string | undefined;
  if (input.templateResourceId) {
    const templateApplication = resolveResourceApplication(input.templateResourceId);
    if (templateApplication.kind !== "template") return res.status(400).json({ error: "Selected resource is not a renderable template." });
    templateCompositionId = templateApplication.compositionId;
  }
  if (input.audioResourceId) {
    const application = resolveResourceApplication(input.audioResourceId);
    if (application.kind !== "audio") return res.status(400).json({ error: "Selected resource is not an audio asset." });
    audioPath = application.assetPath;
    await stat(join(PUBLIC_DIR, audioPath));
  }
  const rawBrief = (input.brief && typeof input.brief === "object") ? input.brief as Record<string, unknown> : {};
  const briefBase = createEditBrief({
    ...rawBrief,
    projectTitle: String(rawBrief.projectTitle ?? "Video edit"),
    platform: rawBrief.platform ?? "youtube",
    goal: rawBrief.goal ?? "storytelling",
    audience: rawBrief.audience ?? "general audience",
    targetDurationSeconds: Math.max(1, trimEnd - trimStart),
    aspectRatio: input.aspectRatio,
    tone: rawBrief.tone ?? "cinematic",
    pacing: rawBrief.pacing ?? "balanced",
    captions: rawBrief.captions ?? "none",
    music: audioPath ? "licensed-library" : "none",
    language: rawBrief.language ?? "en",
    mustKeep: rawBrief.mustKeep ?? [],
    mustAvoid: rawBrief.mustAvoid ?? [],
    references: rawBrief.references ?? []
  });
  const brief = { ...briefBase, styleId: getStyle(input.styleId) ? input.styleId : briefBase.styleId, outputWidth, outputHeight, fps };
  const plan = createEditPlan(brief, [{ ...sourceInfo, path: `uploads/${filename}` }], input.analysis);
  if (input.opusMotionId) plan.steps.unshift({ id: "opus-motion-resource", action: `Render and apply Opus Motion: ${input.opusMotionId}`, rationale: "Use a selected, licensed, parameterized motion component as an actual video layer.", status: "planned" });
  const jobId = randomUUID();
  const outputLocation = join(OUTPUT_DIR, `${jobId}.mp4`);
  const inputProps: EditorVideoProps = {
    assetPath: `uploads/${filename}`,
    durationSeconds: trimEnd - trimStart,
    outputWidth,
    outputHeight,
    fps,
    title: input.title,
    subtitle: input.subtitle,
    styleId: brief.styleId,
    audioPath,
    fontFamily: fontApplication.family,
    transitionId: input.transitionResourceId,
    effectId: input.effectResourceId,
    trimStartFrame: Math.floor(trimStart * fps),
    trimEndFrame: Math.floor(trimEnd * fps),
    captions: input.captions,
    timeline: input.timeline,
    templateAssetPath: "",
    templateDurationFrames: 0
  };
  jobs.set(jobId, { status: "queued", progress: 0, plan });
  await persistJobs();
  res.status(202).json({ jobId, plan });

  void (async () => {
    const job = jobs.get(jobId)!;
    let templateOutputLocation: string | undefined;
    let gradedOutputLocation: string | undefined;
    let templateBundleOutputLocation: string | undefined;
    try {
      job.status = "rendering";
      if (templateCompositionId) {
        const templateComposition = await selectComposition({ serveUrl, id: templateCompositionId });
        const templateFrames = Math.min(templateComposition.durationInFrames, Math.max(1, Math.round(templateComposition.fps * 3)));
        const templateRelativePath = `generated/templates/${jobId}.mp4`;
        const templateDirectory = join(PUBLIC_DIR, "generated", "templates");
        templateOutputLocation = join(PUBLIC_DIR, templateRelativePath);
        await mkdir(templateDirectory, { recursive: true });
        await renderMedia({
          composition: templateComposition,
          serveUrl,
          codec: "h264",
          outputLocation: templateOutputLocation,
          frameRange: [0, templateFrames - 1],
          chromiumOptions: { gl: "swangle", features: { CanvasDrawElement: true } },
          timeoutInMilliseconds: 120_000
        });
        templateBundleOutputLocation = join(serveUrl, "public", templateRelativePath);
        await mkdir(join(serveUrl, "public", "generated", "templates"), { recursive: true });
        await copyFile(templateOutputLocation, templateBundleOutputLocation);
        inputProps.templateAssetPath = templateRelativePath;
        inputProps.templateDurationFrames = Math.max(1, Math.ceil((templateFrames / templateComposition.fps) * fps));
        plan.steps.unshift({ id: "template-intro", action: `Render and apply template composition: ${templateCompositionId}`, rationale: "The selected real Remotion composition is rendered as a muted opening segment in the final edit.", status: "done" });
      }
      if (input.opusMotionId && opusMotionInfo) {
        const clipFrames = Math.min(1800, Math.max(1, Math.ceil((trimEnd - trimStart) * fps)));
        const totalFrames = Math.ceil((trimEnd - trimStart) * fps);
        if (totalFrames > clipFrames && !opusMotionInfo.loopable) throw new Error(`Opus Motion "${input.opusMotionId}" is not loopable and exceeds the 60-second resource render limit.`);
        const extension = input.opusMotionMode === "overlay" ? "webm" : "mp4";
        const relativePath = `generated/motions/${jobId}.${extension}`;
        await renderOpusMotion({
          id: input.opusMotionId,
          props: input.opusMotionProps ?? {},
          format: input.aspectRatio === "16:9" ? "landscape" : input.aspectRatio === "1:1" ? "square" : "portrait",
          fps,
          frames: clipFrames,
          style: input.opusMotionStyle,
          alpha: input.opusMotionMode === "overlay",
          outputPath: join(PUBLIC_DIR, relativePath)
        });
        inputProps.motionAssetPath = relativePath;
        inputProps.motionAssetMode = input.opusMotionMode;
        inputProps.motionAssetOpacity = input.opusMotionOpacity;
        inputProps.motionAssetLoop = Boolean(opusMotionInfo.loopable && totalFrames > clipFrames);
      }
      const timelineFrames = input.timeline ? timelineDurationFrames(input.timeline) : Math.ceil(inputProps.durationSeconds * fps);
      const renderProps = { ...inputProps, durationSeconds: timelineFrames / fps };
      const composition = await selectComposition({ serveUrl, id: "EditorVideo", inputProps: renderProps });
      await renderMedia({
        composition,
        serveUrl,
        codec: "h264",
        outputLocation,
        inputProps: renderProps,
        chromiumOptions: { gl: "swangle", features: { CanvasDrawElement: true } },
        timeoutInMilliseconds: 120_000,
        onProgress: ({ progress }) => { job.progress = progress; }
      });
      if (input.lutId !== "none") {
        gradedOutputLocation = join(OUTPUT_DIR, jobId + ".graded.mp4");
        await applyLutToVideo(outputLocation, gradedOutputLocation, LUT_PRESETS[input.lutId]);
        await rename(gradedOutputLocation, outputLocation);
        gradedOutputLocation = undefined;
      }
      const outputInfo = await probeMedia(outputLocation, jobId);
      if (outputInfo.kind !== "video" || outputInfo.width !== outputWidth || outputInfo.height !== outputHeight) {
        throw new Error("Rendered output failed media validation.");
      }
      const audioExpected = input.timeline
        ? input.timeline.tracks.some((track) => track.kind === "audio" && !track.muted && track.clips.some((clip) => clip.volume > 0))
        : Boolean(audioPath);
      if (audioExpected && !outputInfo.hasAudio) throw new Error("Rendered output is missing the requested audio stream.");
      job.status = "completed";
      job.progress = 1;
      job.url = `/renders/${jobId}.mp4`;
      await persistJobs();
    } catch (error) {
      job.status = "failed";
      job.error = error instanceof Error ? error.message : "Render failed.";
      await persistJobs();
    } finally {
      if (templateOutputLocation) await unlink(templateOutputLocation).catch(() => undefined);
      if (templateBundleOutputLocation) await unlink(templateBundleOutputLocation).catch(() => undefined);
      if (gradedOutputLocation) await unlink(gradedOutputLocation).catch(() => undefined);
    }
  })();
});

app.get("/api/renders/:id", (req, res) => {
  const job = jobs.get(req.params.id);
  if (!job) return res.status(404).json({ error: "Render job not found." });
  res.json(job);
});

app.use((error: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  const message = error instanceof Error ? error.message : "Unexpected server error.";
  res.status(400).json({ error: message });
});

serveUrl = await bundle({ entryPoint: resolve("src/index.ts") });
app.listen(PORT, "127.0.0.1", () => {
  process.stdout.write(`VIDEO_STUDIO API listening on http://localhost:${PORT}\n`);
});
