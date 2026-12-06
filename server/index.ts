import express from "express";
import multer from "multer";
import { randomUUID } from "node:crypto";
import { mkdir, readdir, stat, unlink } from "node:fs/promises";
import { basename, extname, join, resolve } from "node:path";
import { bundle } from "@remotion/bundler";
import { getCompositions, renderMedia, renderStill, selectComposition } from "@remotion/renderer";
import { z } from "zod";
import { createEditBrief } from "../src/interview";
import { createEditPlan } from "../src/planning";
import { resolveResourceApplication } from "../src/assets/apply-resource";
import { findResources, RESOURCE_REGISTRY, type StudioResource } from "../src/assets/registry";
import { getStyle } from "../src/styles/library";
import { checkFfmpegAvailability, probeMedia } from "../src/media/probe";
import { detectSceneChanges, detectSilence } from "../src/media/analyze";
import type { MediaAnalysis } from "../src/domain";
import type { EditorVideoProps } from "../src/remotion/EditorVideo";

const PORT = Number(process.env.PORT ?? 3001);
const PUBLIC_DIR = resolve("public");
const UPLOAD_DIR = join(PUBLIC_DIR, "uploads");
const OUTPUT_DIR = resolve("renders");
const PREVIEW_DIR = join(PUBLIC_DIR, "previews");
await Promise.all([mkdir(UPLOAD_DIR, { recursive: true }), mkdir(OUTPUT_DIR, { recursive: true }), mkdir(PREVIEW_DIR, { recursive: true })]);

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOAD_DIR),
  filename: (_req, file, cb) => cb(null, `${randomUUID()}${extname(file.originalname).toLowerCase()}`)
});
const allowedExtensions = new Set([".mp4", ".mov", ".m4v", ".webm", ".mp3", ".wav", ".ogg", ".m4a", ".aac"]);
const upload = multer({
  storage,
  limits: { fileSize: 1024 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!allowedExtensions.has(extname(file.originalname).toLowerCase())) return cb(new Error("Unsupported media extension."));
    if (!file.mimetype.startsWith("video/") && !file.mimetype.startsWith("audio/")) return cb(new Error("Only video and audio uploads are accepted."));
    cb(null, true);
  }
});

type Job = { status: "queued" | "rendering" | "completed" | "failed"; progress: number; url?: string; error?: string; plan?: unknown };
const jobs = new Map<string, Job>();
let serveUrl = "";

const RenderSchema = z.object({
  assetId: z.string().min(1).optional(),
  title: z.string().max(300).default(""),
  subtitle: z.string().max(300).default(""),
  styleId: z.string().default("cinematic-documentary"),
  audioResourceId: z.string().optional(),
  fontResourceId: z.string().default("inter-bold"),
  transitionResourceId: z.string().default("remotion-fade"),
  effectResourceId: z.string().default("kinetic-title"),
  templateResourceId: z.string().optional(),
  aspectRatio: z.enum(["9:16", "16:9", "1:1", "4:5"]).default("16:9"),
  trimStartSeconds: z.number().min(0).default(0),
  trimEndSeconds: z.number().positive().optional(),
  captions: z.array(z.object({ text: z.string().min(1).max(300), startFrame: z.number().int().min(0), endFrame: z.number().int().positive() })).default([]),
  analysis: z.object({ sceneChanges: z.array(z.object({ timeSeconds: z.number(), score: z.number().optional() })), silences: z.array(z.object({ startSeconds: z.number(), endSeconds: z.number() })), analyzedAt: z.string(), engine: z.literal("FFmpeg") }).optional(),
  brief: z.unknown().optional()
});

function customizeTemplateProps(defaultProps: Record<string, unknown>, title: string, subtitle: string): Record<string, unknown> {
  const props = { ...defaultProps };
  const primaryKeys = /^(title|text|headline|quote|name|nameText|primaryText|message)$/i;
  const secondaryKeys = /^(subtitle|description|role|caption|author|source|cta|label|titleText)$/i;
  for (const [key, value] of Object.entries(defaultProps)) {
    if (typeof value === "string" && title && primaryKeys.test(key)) props[key] = title;
    else if (typeof value === "string" && subtitle && secondaryKeys.test(key)) props[key] = subtitle;
    else if (Array.isArray(value) && /words/i.test(key) && title) props[key] = title.split(/\s+/).filter(Boolean);
  }
  return props;
}

const dimensions: Record<string, [number, number]> = {
  "9:16": [1080, 1920], "16:9": [1920, 1080], "1:1": [1080, 1080], "4:5": [1080, 1350]
};

const app = express();
app.use(express.json({ limit: "2mb" }));
app.use("/uploads", express.static(UPLOAD_DIR));
app.use("/renders", express.static(OUTPUT_DIR));
app.use("/previews", express.static(PREVIEW_DIR));

app.get("/api/health", async (_req, res) => {
  const ffmpeg = await checkFfmpegAvailability();
  res.json({ status: "ok", ffmpeg, remotionBundle: Boolean(serveUrl) });
});

app.get("/api/resources", (req, res) => {
  const query = String(req.query.query ?? "");
  const requested = String(req.query.category ?? "");
  const categories = ["font", "template", "transition", "text-effect", "audio", "3d"];
  const category = categories.includes(requested) ? requested as StudioResource["category"] : undefined;
  const resources = findResources(query, category);
  res.json({ total: resources.length, librarySize: RESOURCE_REGISTRY.length, resources });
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

app.post("/api/resources/preview", async (req, res) => {
  const parsed = z.object({ resourceId: z.string().min(1), title: z.string().max(300).default(""), subtitle: z.string().max(300).default("") }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid template preview request." });
  const application = resolveResourceApplication(parsed.data.resourceId);
  if (application.kind !== "template") return res.status(400).json({ error: "Only integrated template compositions can be previewed." });
  const compositions = await getCompositions({ serveUrl, inputProps: {} });
  const metadata = compositions.find((item) => item.id === application.compositionId);
  if (!metadata) return res.status(422).json({ error: "Template composition is not registered in this Remotion bundle." });
  const defaults = (metadata as unknown as { defaultProps?: Record<string, unknown> }).defaultProps ?? {};
  const inputProps = customizeTemplateProps(defaults, parsed.data.title, parsed.data.subtitle);
  const composition = await selectComposition({ serveUrl, id: application.compositionId, inputProps });
  const filename = `${randomUUID()}.png`;
  await renderStill({
    composition, serveUrl, output: join(PREVIEW_DIR, filename),
    frame: Math.min(Math.max(0, Math.floor(composition.durationInFrames * 0.35)), composition.durationInFrames - 1),
    inputProps, chromiumOptions: { gl: "swangle" }
  });
  res.json({ url: `/previews/${filename}`, width: composition.width, height: composition.height });
});

app.post("/api/assets", upload.single("file"), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: "No media file was uploaded." });
  try {
    const asset = await probeMedia(req.file.path, req.file.filename);
    res.status(201).json({ asset: { ...asset, url: `/uploads/${req.file.filename}`, path: `uploads/${req.file.filename}` } });
  } catch (error) {
    await unlink(req.file.path).catch(() => undefined);
    res.status(422).json({ error: error instanceof Error ? error.message : "Could not inspect uploaded media." });
  }
});

app.get("/api/assets", async (_req, res) => {
  const files = await readdir(UPLOAD_DIR);
  const assets = await Promise.all(files.map(async (filename) => {
    try {
      const asset = await probeMedia(join(UPLOAD_DIR, filename), filename);
      return { ...asset, path: `uploads/${filename}`, url: `/uploads/${filename}` };
    } catch { return null; }
  }));
  res.json({ assets: assets.filter(Boolean) });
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

app.post("/api/plans", (req, res) => {
  const brief = createEditBrief(req.body?.brief);
  const plan = createEditPlan(brief, Array.isArray(req.body?.assets) ? req.body.assets : [], req.body?.analysis as MediaAnalysis | undefined);
  res.json({ brief, plan });
});

app.post("/api/render", async (req, res) => {
  const parsed = RenderSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid render request." });
  const input = parsed.data;
  if (!input.assetId && !input.templateResourceId) return res.status(400).json({ error: "Upload a video or select a standalone template to render." });
  const filename = input.templateResourceId ? "" : input.assetId ? basename(input.assetId) : "";
  if (!input.templateResourceId && input.assetId && filename !== input.assetId) return res.status(400).json({ error: "Invalid asset identifier." });
  let sourceInfo: Awaited<ReturnType<typeof probeMedia>> | undefined;
  if (filename) {
    const sourcePath = join(UPLOAD_DIR, filename);
    try { sourceInfo = await probeMedia(sourcePath, filename); }
    catch { return res.status(404).json({ error: "Uploaded source media was not found or could not be inspected." }); }
    if (sourceInfo.kind !== "video") return res.status(400).json({ error: "The editor render currently requires a video source." });
  }
  const trimStart = input.trimStartSeconds;
  const trimEnd = input.trimEndSeconds ?? sourceInfo?.durationSeconds ?? 30;
  if (sourceInfo && (trimStart >= trimEnd || (sourceInfo.durationSeconds && trimEnd > sourceInfo.durationSeconds + 0.05))) {
    return res.status(400).json({ error: "Trim range is outside the source clip." });
  }
  const [outputWidth, outputHeight] = dimensions[input.aspectRatio];
  const fps = sourceInfo?.fps && sourceInfo.fps > 0 ? Math.min(60, Math.max(24, Math.round(sourceInfo.fps))) : 30;
  let audioPath = "";
  const fontApplication = resolveResourceApplication(input.fontResourceId);
  const transitionApplication = resolveResourceApplication(input.transitionResourceId);
  const effectApplication = resolveResourceApplication(input.effectResourceId);
  const effectResource = findResources("").find((resource) => resource.id === input.effectResourceId);
  if (fontApplication.kind !== "font" || transitionApplication.kind !== "transition" || effectApplication.kind !== "component" || effectResource?.category !== "text-effect") {
    return res.status(400).json({ error: "Selected font, transition or effect has an incompatible resource type." });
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
  const plan = createEditPlan(brief, sourceInfo ? [{ ...sourceInfo, path: `uploads/${filename}` }] : [], input.analysis);
  const jobId = randomUUID();
  const outputLocation = join(OUTPUT_DIR, `${jobId}.mp4`);
  const inputProps: EditorVideoProps = {
    assetPath: filename ? `uploads/${filename}` : "",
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
    captions: input.captions
  };
  let renderCompositionId = "EditorVideo";
  let renderInputProps: Record<string, unknown> = inputProps;
  let expectedWidth = outputWidth;
  let expectedHeight = outputHeight;
  if (input.templateResourceId) {
    if (input.audioResourceId) return res.status(400).json({ error: "Standalone template exports do not mix the editor audio selection yet. Clear the audio selection or export a source-video edit." });
    const templateApplication = resolveResourceApplication(input.templateResourceId);
    if (templateApplication.kind !== "template") return res.status(400).json({ error: "Selected resource is not a standalone template." });
    const compositions = await getCompositions({ serveUrl, inputProps: {} });
    const template = compositions.find((item) => item.id === templateApplication.compositionId);
    if (!template) return res.status(422).json({ error: "Selected template is not registered in the current Remotion bundle." });
    const metadata = template as unknown as { defaultProps?: Record<string, unknown>; width: number; height: number };
    renderCompositionId = templateApplication.compositionId;
    renderInputProps = customizeTemplateProps(metadata.defaultProps ?? {}, input.title, input.subtitle);
    expectedWidth = metadata.width;
    expectedHeight = metadata.height;
    plan.recommendedTemplateId = input.templateResourceId;
  }
  jobs.set(jobId, { status: "queued", progress: 0, plan });
  res.status(202).json({ jobId, plan });

  void (async () => {
    const job = jobs.get(jobId)!;
    try {
      job.status = "rendering";
      const composition = await selectComposition({ serveUrl, id: renderCompositionId, inputProps: renderInputProps });
      await renderMedia({
        composition,
        serveUrl,
        codec: "h264",
        outputLocation,
        inputProps: renderInputProps,
        chromiumOptions: { gl: "swangle" },
        onProgress: ({ progress }) => { job.progress = progress; }
      });
      const outputInfo = await probeMedia(outputLocation, jobId);
      if (outputInfo.kind !== "video" || outputInfo.width !== expectedWidth || outputInfo.height !== expectedHeight) {
        throw new Error("Rendered output failed media validation.");
      }
      job.status = "completed";
      job.progress = 1;
      job.url = `/renders/${jobId}.mp4`;
    } catch (error) {
      job.status = "failed";
      job.error = error instanceof Error ? error.message : "Render failed.";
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
