import React, { useEffect, useMemo, useRef, useState } from "react";
import { Player } from "@remotion/player";
import { FONT_CATALOG } from "../assets/fonts";
import { EditorVideo, type EditorVideoProps } from "../remotion/EditorVideo";
import { ProjectShowcase, type ProjectShowcaseProps } from "../remotion/ProjectShowcase";
import { STYLE_LIBRARY } from "../styles/library";
import { HOOK_RECIPES } from "../styles/hooks";
import { createTimeline, deleteTimelineClip, duplicateTimelineClip, moveTimelineClip, splitTimelineClip, trimTimelineClip, timelineDurationFrames, type Timeline } from "../timeline/model";
import { createScenePlan, createScriptFromPrompt, scenePlanToTimeline, updatePlannedScene, type ScenePlan } from "../production/scene-plan";
import { ThreeDExplainer, type ThreeDExplainerProps } from "../remotion/ThreeDExplainer";

type Asset = { id: string; path: string; kind: string; durationSeconds?: number; width?: number; height?: number; fps?: number; url: string };
type Resource = { id: string; name: string; category: string; status: string; license: string; source: string; apply: string; testComposition?: string; verificationStatus?: string };
type Plan = { recommendedTemplateId: string; recommendedResources: { fontId: string; transitionId: string; textEffectId: string; audioId?: string; templateId: string }; resources: Record<string, string[]>; steps: Array<{id:string;action:string;rationale:string}> };
type MediaAnalysis = { sceneChanges: Array<{ timeSeconds: number }>; silences: Array<{ startSeconds: number; endSeconds: number }>; analyzedAt: string; engine: "FFmpeg" };
type OpusStats = { motions: number; styles: number; transitions: number; recipes: number; total: number };
type OpusMotion = { kind: "motion"; id: string; score: number; why: string[]; overlay?: boolean; overlayProps?: Record<string, unknown>; props?: Record<string, unknown>; title?: string; category?: string; };
type RenderJob = { status: "queued" | "rendering" | "completed" | "failed"; progress: number; url?: string; error?: string };
type StoredProject = { id: string; name: string; updatedAt: string };
type TranscriptSegment = { startSeconds: number; endSeconds: number; text: string };
type ShowcaseResearch = { sourceType: "github" | "website"; sourceUrl: string; projectName: string; tagline: string; description: string; features: string[]; language?: string; topics: string[]; homepage?: string; license?: string; stars?: number; ogImageUrl?: string; researchNotes: string[] };
type ShowcaseBeat = { id: string; label: string; narration: string; onScreenText: string; durationSeconds: number };

const categories = ["all", "template", "style", "font", "transition", "text-effect", "motion-effect", "3d", "audio", "lut"];
const OUTPUT_SIZES: Record<string, [number, number]> = { "9:16": [1080, 1920], "16:9": [1920, 1080], "1:1": [1080, 1080], "4:5": [1080, 1350] };
const defaults = {
  projectTitle: "My video",
  platform: "youtube-shorts",
  goal: "promotion",
  audience: "general audience",
  targetDurationSeconds: 30,
  aspectRatio: "9:16",
  tone: "energetic",
  pacing: "dynamic",
  captions: "clean",
  music: "licensed-library",
  language: "en",
  mustKeep: [] as string[],
  mustAvoid: [] as string[],
  references: [] as string[]
};

export const App: React.FC = () => {
  const [mode, setMode] = useState<"editor" | "showcase">("editor");
  const [workflowMode, setWorkflowMode] = useState<"create" | "manual">("create");
  const [promptInput, setPromptInput] = useState("Объясни, что делает приложение для продуктивности, кому оно нужно и где зрители могут найти больше полезных приложений в нашем Telegram-канале APP M.");
  const [creatingFromPrompt, setCreatingFromPrompt] = useState(false);
  const [visualAssetReady, setVisualAssetReady] = useState(false);
  const [showcaseUrl, setShowcaseUrl] = useState("");
  const [showcaseResearch, setShowcaseResearch] = useState<ShowcaseResearch | null>(null);
  const [showcaseBeats, setShowcaseBeats] = useState<ShowcaseBeat[]>([]);
  const [showcaseName, setShowcaseName] = useState("");
  const [showcaseTagline, setShowcaseTagline] = useState("");
  const [showcaseDescription, setShowcaseDescription] = useState("");
  const [showcaseFeaturesText, setShowcaseFeaturesText] = useState("");
  const [showcaseScreenshotIds, setShowcaseScreenshotIds] = useState<string[]>([]);
  const [showcaseAccent, setShowcaseAccent] = useState("#8bb8ff");
  const [showcaseDuration, setShowcaseDuration] = useState(24);
  const [showcaseAspectRatio, setShowcaseAspectRatio] = useState("9:16");
  const [showcaseAudioPath, setShowcaseAudioPath] = useState("");
  const [showcaseResearching, setShowcaseResearching] = useState(false);
  const [showcaseUploading, setShowcaseUploading] = useState(false);
  const [asset, setAsset] = useState<Asset | null>(null);
  const [assets, setAssets] = useState<Asset[]>([]);
  const [timeline, setTimeline] = useState<Timeline>(() => createTimeline(30));
  const [selectedTimelineClipId, setSelectedTimelineClipId] = useState("");
  const [timelineZoom, setTimelineZoom] = useState(1);
  const [playheadFrame, setPlayheadFrame] = useState(0);
  const playerRef = useRef<React.ElementRef<typeof Player>>(null);
  const [uploading, setUploading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<MediaAnalysis | null>(null);
  const [whisperAvailability, setWhisperAvailability] = useState<{ available: boolean; reason?: string }>({ available: false });
  const [transcribing, setTranscribing] = useState(false);
  const [transcript, setTranscript] = useState<TranscriptSegment[]>([]);
  const [captionCues, setCaptionCues] = useState<EditorVideoProps["captions"]>([]);
  const [error, setError] = useState("");
  const [resources, setResources] = useState<Resource[]>([]);
  const [librarySize, setLibrarySize] = useState(0);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [selectedAudioId, setSelectedAudioId] = useState("");
  const [selectedAudioPath, setSelectedAudioPath] = useState("");
  const [selectedFontId, setSelectedFontId] = useState("inter-bold");
  const [selectedTransitionId, setSelectedTransitionId] = useState("remotion-fade");
  const [selectedEffectId, setSelectedEffectId] = useState("kinetic-title");
  const [selectedResourceInfo, setSelectedResourceInfo] = useState("");
  const [opusQuery, setOpusQuery] = useState("");
  const [opusResults, setOpusResults] = useState<OpusMotion[]>([]);
  const [opusStats, setOpusStats] = useState<OpusStats | null>(null);
  const [opusSearching, setOpusSearching] = useState(false);
  const [selectedOpusMotion, setSelectedOpusMotion] = useState<OpusMotion | null>(null);
  const [opusPreviewPath, setOpusPreviewPath] = useState("");
  const [opusPropsText, setOpusPropsText] = useState("{}");
  const [opusMode, setOpusMode] = useState<"overlay" | "replace">("overlay");
  const [selectedTemplateId, setSelectedTemplateId] = useState("");
  const [styleId, setStyleId] = useState("3d-explainer");
  const [selectedHookId, setSelectedHookId] = useState("hook-open-loop");
  const [selectedLutId, setSelectedLutId] = useState("none");
  const [title, setTitle] = useState("A story worth watching");
  const [subtitle, setSubtitle] = useState("VIDEO STUDIO");
  const [captionText, setCaptionText] = useState("");
  const [trimStart, setTrimStart] = useState(0);
  const [trimEnd, setTrimEnd] = useState(30);
  const [brief, setBrief] = useState(defaults);
  const [scriptInput, setScriptInput] = useState("");
  const [sceneTargetDuration, setSceneTargetDuration] = useState(30);
  const [scenePlan, setScenePlan] = useState<ScenePlan | null>(null);
  const [plan, setPlan] = useState<Plan | null>(null);
  const [jobId, setJobId] = useState("");
  const [job, setJob] = useState<RenderJob | null>(null);
  const [health, setHealth] = useState<"checking" | "ready" | "warning">("checking");
  const [savedProjects, setSavedProjects] = useState<StoredProject[]>([]);
  const [activeProjectId, setActiveProjectId] = useState("");
  const [savingProject, setSavingProject] = useState(false);

  useEffect(() => {
    fetch("/api/projects").then((response) => response.json()).then((data) => {
      setSavedProjects(Array.isArray(data.projects) ? data.projects : []);
    }).catch(() => setSavedProjects([]));
  }, []);

  useEffect(() => {
    fetch("/api/health").then((r) => r.json()).then((data) => {
      setHealth(data.ffmpeg?.ffmpeg && data.ffmpeg?.ffprobe ? "ready" : "warning");
      setWhisperAvailability({ available: Boolean(data.whisper?.available), reason: data.whisper?.reason });
    }).catch(() => setHealth("warning"));
  }, []);

  useEffect(() => {
    const params = new URLSearchParams();
    if (query) params.set("query", query);
    if (category !== "all") params.set("category", category);
    fetch(`/api/resources?${params.toString()}`)
      .then((r) => r.json())
      .then((data) => { setResources(data.resources ?? []); setLibrarySize(data.librarySize ?? 0); })
      .catch(() => setResources([]));
  }, [query, category]);

  useEffect(() => {
    if (!jobId) return;
    let alive = true;
    let timer: number | undefined;
    const poll = async () => {
      try {
        const response = await fetch(`/api/renders/${jobId}`);
        const data = await response.json();
        if (alive) {
          setJob(data);
          if ((data.status === "completed" || data.status === "failed") && timer) window.clearInterval(timer);
        }
      } catch {
        if (alive) setError("Could not read render status.");
      }
    };
    void poll();
    timer = window.setInterval(poll, 1000);
    return () => { alive = false; if (timer !== undefined) window.clearInterval(timer); };
  }, [jobId]);

  const selectedStyle = useMemo(() => STYLE_LIBRARY.find((s) => s.id === styleId), [styleId]);
  const scenePlanIsCurrent = Boolean(scenePlan && scenePlan.sourceScript === scriptInput.trim() && scenePlan.targetDurationSeconds === sceneTargetDuration && scenePlan.styleId === styleId && scenePlan.hookId === selectedHookId && scenePlan.fps === timeline.fps);
  const outputSize = useMemo(() => OUTPUT_SIZES[brief.aspectRatio] ?? [1920, 1080], [brief.aspectRatio]);
  const timelineSeconds = Math.max(1, timelineDurationFrames(timeline) / timeline.fps);
  const previewProps = useMemo<EditorVideoProps>(() => ({
    assetPath: asset?.path ?? "", durationSeconds: timelineSeconds, outputWidth: outputSize[0], outputHeight: outputSize[1], fps: timeline.fps,
    title, subtitle, styleId, audioPath: selectedAudioPath, fontFamily: FONT_CATALOG.find((font) => font.id === selectedFontId)?.family ?? "Inter",
    transitionId: selectedTransitionId, effectId: selectedEffectId, trimStartFrame: Math.floor(trimStart * 30), trimEndFrame: Math.floor(trimEnd * 30), captions: captionCues.length ? captionCues : captionText.trim() ? [{ text: captionText.trim(), startFrame: timeline.fps, endFrame: Math.max(1, Math.floor((trimEnd - trimStart) * timeline.fps)) }] : [],
    motionAssetPath: opusPreviewPath, motionAssetMode: opusMode, motionAssetOpacity: 0.82, motionAssetLoop: false, timeline
  }), [asset, timeline, timelineSeconds, outputSize, title, subtitle, styleId, selectedAudioPath, selectedFontId, selectedTransitionId, selectedEffectId, captionText, captionCues, opusPreviewPath, opusMode]);
  type BriefTextKey = "projectTitle" | "platform" | "goal" | "audience" | "aspectRatio" | "language" | "tone" | "pacing";
  const updateBrief = (key: BriefTextKey, value: string) => setBrief((current) => ({ ...current, [key]: value }));

  const renderScenePlanToTimeline = async (planToRender: ScenePlan) => {
    const response = await fetch("/api/production/visual-assets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ scenePlan: planToRender, aspectRatio: "9:16" })
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error ?? "Не удалось создать 3D-сцены.");
    const generatedAsset = result.asset as Asset;
    const nextTimeline = scenePlanToTimeline(planToRender, timeline, generatedAsset);
    setAsset(generatedAsset);
    setAssets((current) => [generatedAsset, ...current.filter((item) => item.id !== generatedAsset.id)]);
    setTimeline(nextTimeline);
    setCaptionCues(planToRender.scenes.reduce<EditorVideoProps["captions"]>((cues, scene) => {
      const startFrame = cues.length ? cues[cues.length - 1]!.endFrame : 0;
      cues.push({ text: scene.onScreenText, startFrame, endFrame: startFrame + scene.durationFrames });
      return cues;
    }, []));
    setTrimStart(0);
    setTrimEnd(planToRender.targetDurationSeconds);
    setSelectedTimelineClipId("");
    setVisualAssetReady(true);
    setSelectedResourceInfo("Локальные 3D-сцены созданы Remotion/Three.js, FFprobe проверил источник, клипы добавлены в существующую V1 Timeline.");
  };

  const createFromPrompt = async () => {
    setCreatingFromPrompt(true);
    setError("");
    try {
      const draft = createScriptFromPrompt(promptInput);
      const generated = createScenePlan({
        script: draft.script,
        targetDurationSeconds: sceneTargetDuration,
        styleId: "3d-explainer",
        hookId: selectedHookId,
        fps: timeline.fps
      });
      setScriptInput(draft.script);
      setScenePlan(generated);
      setStyleId("3d-explainer");
      setBrief((current) => ({ ...current, aspectRatio: "9:16", language: "ru", targetDurationSeconds: sceneTargetDuration, tone: "minimal", pacing: "balanced" }));
      setCaptionText("");
      setTitle("");
      setSubtitle("");
      await renderScenePlanToTimeline(generated);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Не удалось создать видео по запросу.");
      setVisualAssetReady(false);
    } finally {
      setCreatingFromPrompt(false);
    }
  };

  const regenerateSceneVisuals = async () => {
    if (!scenePlan) return;
    setCreatingFromPrompt(true);
    setError("");
    try {
      let planToRender = scenePlan;
      if (scenePlan.sourceScript !== scriptInput.trim() || scenePlan.targetDurationSeconds !== sceneTargetDuration || scenePlan.styleId !== "3d-explainer") {
        planToRender = createScenePlan({ script: scriptInput, targetDurationSeconds: sceneTargetDuration, styleId: "3d-explainer", hookId: selectedHookId, fps: timeline.fps });
        setScenePlan(planToRender);
        setStyleId("3d-explainer");
      }
      await renderScenePlanToTimeline(planToRender);
    }
    catch (e) { setError(e instanceof Error ? e.message : "Не удалось обновить 3D-сцены."); setVisualAssetReady(false); }
    finally { setCreatingFromPrompt(false); }
  };

  const generateScriptScenePlan = () => {
    setError("");
    try {
      const fps = timeline.fps;
      const generated = createScenePlan({
        script: scriptInput,
        targetDurationSeconds: sceneTargetDuration,
        styleId,
        hookId: selectedHookId,
        fps
      });
      setScenePlan(generated);
      setCaptionCues([]);
      setSelectedResourceInfo(`Scene Plan generated locally: ${generated.scenes.length} scenes · rules-based, not an LLM.`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Не удалось создать план сцен.");
    }
  };

  const editScene = (sceneId: string, patch: Partial<Pick<ScenePlan["scenes"][number], "onScreenText" | "narration" | "visualDirection">>) => {
    setVisualAssetReady(false);
    setScenePlan((current) => current ? {
      ...current,
      scenes: current.scenes.map((scene) => scene.id === sceneId ? { ...scene, ...patch } : scene)
    } : current);
    if (patch.onScreenText !== undefined) setCaptionCues((current) => current.map((cue, index) => scenePlan?.scenes[index]?.id === sceneId ? { ...cue, text: patch.onScreenText ?? cue.text } : cue));
  };

  const resizeScene = (sceneId: string, durationSeconds: number) => {
    setVisualAssetReady(false);
    setScenePlan((current) => current ? updatePlannedScene(current, sceneId, { durationSeconds }) : current);
  };

  const applyScenePlan = () => {
    if (!scenePlan) return;
    if (!asset || asset.kind !== "video") {
      setError("Сначала импортируйте исходное видео. Scene Plan не создаёт фиктивный assetId и не обходит обязательное видео для рендера.");
      return;
    }
    try {
      const nextTimeline = scenePlanToTimeline(scenePlan, timeline, asset);
      setTimeline(nextTimeline);
      const cues: EditorVideoProps["captions"] = [];
      let cursor = 0;
      for (const scene of scenePlan.scenes) {
        cues.push({ text: scene.onScreenText, startFrame: cursor, endFrame: cursor + scene.durationFrames });
        cursor += scene.durationFrames;
      }
      setCaptionCues(cues);
      setCaptionText("");
      setTitle("");
      setSubtitle("");
      setTrimStart(0);
      setTrimEnd(scenePlan.targetDurationSeconds);
      setBrief((current) => ({ ...current, targetDurationSeconds: scenePlan.targetDurationSeconds, language: "ru" }));
      setSelectedTimelineClipId("");
      setSelectedResourceInfo(`Applied ${scenePlan.scenes.length} scenes to existing V1 video track. Existing audio tracks were preserved.`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Не удалось применить Scene Plan к Timeline.");
    }
  };

  const showcaseFeatures = showcaseFeaturesText.split("\\n").map((value) => value.trim()).filter(Boolean).slice(0, 5);
  const showcaseSize = OUTPUT_SIZES[showcaseAspectRatio] ?? [1080, 1920];
  const showcaseProps = useMemo<ProjectShowcaseProps>(() => ({
    projectName: showcaseName || "Your Project", tagline: showcaseTagline || "A product worth discovering.", description: showcaseDescription || "Showcase your digital product.",
    features: showcaseFeatures.length ? showcaseFeatures : ["Built for real workflows"], sourceUrl: showcaseResearch?.homepage || showcaseResearch?.sourceUrl || showcaseUrl || "example.com",
    screenshotPaths: showcaseScreenshotIds.map((id) => `uploads/${id}`), audioPath: showcaseAudioPath, accentColor: showcaseAccent,
    durationSeconds: showcaseDuration, outputWidth: showcaseSize[0], outputHeight: showcaseSize[1], fps: 30
  }), [showcaseName, showcaseTagline, showcaseDescription, showcaseFeaturesText, showcaseResearch, showcaseUrl, showcaseScreenshotIds, showcaseAudioPath, showcaseAccent, showcaseDuration, showcaseAspectRatio]);

  const researchShowcase = async () => {
    if (!showcaseUrl.trim()) return;
    setShowcaseResearching(true); setError("");
    try {
      const response = await fetch("/api/showcase/research", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ url: showcaseUrl, tone: "polished", platform: "youtube-shorts", durationSeconds: showcaseDuration }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Project research failed.");
      const research = data.research as ShowcaseResearch;
      setShowcaseResearch(research); setShowcaseBeats(data.beats ?? []);
      setShowcaseName(research.projectName); setShowcaseTagline(research.tagline); setShowcaseDescription(research.description);
      setShowcaseFeaturesText((research.features ?? []).join("\\n"));
    } catch (e) { setError(e instanceof Error ? e.message : "Project research failed."); }
    finally { setShowcaseResearching(false); }
  };

  const uploadShowcaseImage = async (file?: File) => {
    if (!file) return;
    setShowcaseUploading(true); setError("");
    try {
      const form = new FormData(); form.append("file", file);
      const response = await fetch("/api/showcase/assets", { method: "POST", body: form });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Screenshot upload failed.");
      setShowcaseScreenshotIds((current) => [...current, data.asset.id].slice(0, 4));
    } catch (e) { setError(e instanceof Error ? e.message : "Screenshot upload failed."); }
    finally { setShowcaseUploading(false); }
  };

  const renderShowcase = async () => {
    if (!showcaseResearch) return;
    setError(""); setJob(null); setJobId("");
    try {
      const response = await fetch("/api/showcase/render", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({
        projectName: showcaseName, tagline: showcaseTagline, description: showcaseDescription, features: showcaseFeatures,
        sourceUrl: showcaseResearch.homepage || showcaseResearch.sourceUrl, screenshotIds: showcaseScreenshotIds, audioPath: showcaseAudioPath,
        aspectRatio: showcaseAspectRatio, durationSeconds: showcaseDuration, accentColor: showcaseAccent
      }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Showcase render could not start.");
      setJobId(data.jobId); setJob({ status: "queued", progress: 0 });
    } catch (e) { setError(e instanceof Error ? e.message : "Showcase render could not start."); }
  };

  const saveCurrentProject = async () => {
    setSavingProject(true);
    setError("");
    const data = {
      mode, workflowMode, promptInput, visualAssetReady, showcaseUrl, showcaseResearch, showcaseBeats, showcaseName, showcaseTagline, showcaseDescription, showcaseFeaturesText, showcaseScreenshotIds, showcaseAccent, showcaseDuration, showcaseAspectRatio, showcaseAudioPath,
      asset, assets, timeline, analysis, transcript, captionCues, brief, styleId, title, subtitle, captionText, trimStart, trimEnd,
      selectedAudioId, selectedAudioPath, selectedFontId, selectedTransitionId, selectedEffectId,
      selectedTemplateId, selectedOpusMotion, opusPropsText, opusMode, selectedHookId, selectedLutId,
      scriptInput, sceneTargetDuration, scenePlan
    };
    try {
      const response = await fetch(activeProjectId ? `/api/projects/${activeProjectId}` : "/api/projects", {
        method: activeProjectId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: brief.projectTitle || "Untitled project", data })
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Project could not be saved.");
      const saved = result.project as { id: string; name: string; createdAt: string; updatedAt: string };
      setActiveProjectId(saved.id);
      setSavedProjects((current) => [saved, ...current.filter((project) => project.id !== saved.id)]);
      setSelectedResourceInfo(`Project saved: ${saved.name}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Project could not be saved.");
    } finally {
      setSavingProject(false);
    }
  };

  const openSavedProject = async (id: string) => {
    if (!id) { setActiveProjectId(""); return; }
    setError("");
    try {
      const response = await fetch(`/api/projects/${id}`);
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Project could not be loaded.");
      const data = result.project.data as Record<string, unknown>;
      setActiveProjectId(id);
      setMode(data.mode === "showcase" ? "showcase" : "editor");
      setWorkflowMode(data.workflowMode === "manual" ? "manual" : "create");
      setPromptInput(typeof data.promptInput === "string" ? data.promptInput : "");
      setShowcaseUrl(typeof data.showcaseUrl === "string" ? data.showcaseUrl : "");
      setShowcaseResearch((data.showcaseResearch as ShowcaseResearch | null) ?? null);
      setShowcaseBeats(Array.isArray(data.showcaseBeats) ? data.showcaseBeats as ShowcaseBeat[] : []);
      setShowcaseName(typeof data.showcaseName === "string" ? data.showcaseName : "");
      setShowcaseTagline(typeof data.showcaseTagline === "string" ? data.showcaseTagline : "");
      setShowcaseDescription(typeof data.showcaseDescription === "string" ? data.showcaseDescription : "");
      setShowcaseFeaturesText(typeof data.showcaseFeaturesText === "string" ? data.showcaseFeaturesText : "");
      setShowcaseScreenshotIds(Array.isArray(data.showcaseScreenshotIds) ? data.showcaseScreenshotIds as string[] : []);
      setShowcaseAccent(typeof data.showcaseAccent === "string" ? data.showcaseAccent : "#8bb8ff");
      setShowcaseDuration(typeof data.showcaseDuration === "number" ? data.showcaseDuration : 24);
      setShowcaseAspectRatio(typeof data.showcaseAspectRatio === "string" ? data.showcaseAspectRatio : "9:16");
      setShowcaseAudioPath(typeof data.showcaseAudioPath === "string" ? data.showcaseAudioPath : "");
      const restoredAsset = (data.asset as Asset | null) ?? null;
      setAsset(restoredAsset);
      setAssets(Array.isArray(data.assets) ? data.assets as Asset[] : (restoredAsset ? [restoredAsset] : []));
      if (data.timeline && typeof data.timeline === "object") setTimeline(data.timeline as Timeline);
      else if (restoredAsset?.kind === "video") {
        const fps = restoredAsset.fps && restoredAsset.fps > 0 ? Math.min(60, Math.max(24, Math.round(restoredAsset.fps))) : 30;
        const startFrame = Math.max(0, Math.floor((typeof data.trimStart === "number" ? data.trimStart : 0) * fps));
        const endFrame = Math.max(startFrame + 1, Math.ceil((typeof data.trimEnd === "number" ? data.trimEnd : restoredAsset.durationSeconds ?? 30) * fps));
        setTimeline({ version: 1, fps, tracks: [
          { id: "V1", kind: "video", name: "Video 1", muted: false, locked: false, clips: [{ id: crypto.randomUUID(), assetId: restoredAsset.id, kind: "video", startFrame: 0, durationFrames: endFrame - startFrame, sourceStartFrame: startFrame, volume: 1, playbackRate: 1, opacity: 1 }] },
          { id: "A1", kind: "audio", name: "Audio 1", muted: false, locked: false, clips: [] }
        ] });
      } else setTimeline(createTimeline(30));
      setSelectedTimelineClipId("");
      setAnalysis((data.analysis as MediaAnalysis | null) ?? null);
      setTranscript(Array.isArray(data.transcript) ? data.transcript as TranscriptSegment[] : []);
      setCaptionCues(Array.isArray(data.captionCues) ? data.captionCues as EditorVideoProps["captions"] : []);
      setBrief((data.brief as typeof defaults) ?? defaults);
      setStyleId(typeof data.styleId === "string" ? data.styleId : "creator-fast-cut");
      const restoredHookId = typeof data.selectedHookId === "string" ? data.selectedHookId : "";
      setSelectedHookId(HOOK_RECIPES.some((recipe) => recipe.id === restoredHookId) ? restoredHookId : "hook-open-loop");
      const restoredLutId = typeof data.selectedLutId === "string" ? data.selectedLutId : "none";
      setSelectedLutId(["none", "cinematic-neutral", "warm-film", "teal-orange"].includes(restoredLutId) ? restoredLutId : "none");
      setTitle(typeof data.title === "string" ? data.title : "A story worth watching");
      setSubtitle(typeof data.subtitle === "string" ? data.subtitle : "VIDEO STUDIO");
      setCaptionText(typeof data.captionText === "string" ? data.captionText : "");
      setTrimStart(typeof data.trimStart === "number" ? data.trimStart : 0);
      setTrimEnd(typeof data.trimEnd === "number" ? data.trimEnd : 30);
      setSelectedAudioId(typeof data.selectedAudioId === "string" ? data.selectedAudioId : "");
      setSelectedAudioPath(typeof data.selectedAudioPath === "string" ? data.selectedAudioPath : "");
      setSelectedFontId(typeof data.selectedFontId === "string" ? data.selectedFontId : "inter-bold");
      setSelectedTransitionId(typeof data.selectedTransitionId === "string" ? data.selectedTransitionId : "remotion-fade");
      setSelectedEffectId(typeof data.selectedEffectId === "string" ? data.selectedEffectId : "kinetic-title");
      setSelectedTemplateId(typeof data.selectedTemplateId === "string" ? data.selectedTemplateId : "");
      setSelectedOpusMotion((data.selectedOpusMotion as OpusMotion | null) ?? null);
      setOpusPropsText(typeof data.opusPropsText === "string" ? data.opusPropsText : "{}");
      setOpusMode(data.opusMode === "replace" ? "replace" : "overlay");
      setScriptInput(typeof data.scriptInput === "string" ? data.scriptInput : "");
      setSceneTargetDuration(typeof data.sceneTargetDuration === "number" ? data.sceneTargetDuration : 30);
      setScenePlan(data.scenePlan && typeof data.scenePlan === "object" ? data.scenePlan as ScenePlan : null);
      setVisualAssetReady(Boolean(data.visualAssetReady && restoredAsset?.kind === "video"));
      setPlan(null);
      setJob(null);
      setJobId("");
      setSelectedResourceInfo("Project restored from local project storage.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Project could not be loaded.");
    }
  };

  const upload = async (file?: File) => {
    if (!file) return;
    setError("");
    setUploading(true);
    try {
      const form = new FormData();
      form.append("file", file);
      const response = await fetch("/api/assets", { method: "POST", body: form });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Upload failed");
      const uploadedAsset = data.asset as Asset;
      setAssets((current) => [...current.filter((item) => item.id !== uploadedAsset.id), uploadedAsset]);
      if (uploadedAsset.kind === "video") setAsset(uploadedAsset);
      const detectedFps = uploadedAsset.fps && uploadedAsset.fps > 0 ? Math.min(60, Math.max(24, Math.round(uploadedAsset.fps))) : 30;
      const newClipId = crypto.randomUUID();
      setSelectedTimelineClipId(newClipId);
      setTimeline((current) => {
        const hasVideo = current.tracks.some((track) => track.kind === "video" && track.clips.length > 0);
        const fps = uploadedAsset.kind === "video" && !hasVideo ? detectedFps : current.fps;
        const base = current.fps === fps ? current : { ...current, fps };
        const kind = uploadedAsset.kind === "audio" ? "audio" as const : "video" as const;
        const track = base.tracks.find((item) => item.kind === kind);
        if (!track) return base;
        const id = newClipId;
        const durationFrames = Math.max(1, Math.ceil((uploadedAsset.durationSeconds ?? 1) * fps));
        const startFrame = kind === "audio" ? 0 : Math.max(0, ...base.tracks.filter((item) => item.kind === "video").flatMap((item) => item.clips.map((clip) => clip.startFrame + clip.durationFrames)));
        return { ...base, tracks: base.tracks.map((item) => item.id === track.id ? { ...item, clips: [...item.clips, { id, assetId: uploadedAsset.id, kind, startFrame, durationFrames, sourceStartFrame: 0, volume: 1, playbackRate: 1, opacity: 1 }] } : item) };
      });
      setAnalysis(null);
      setTranscript([]);
      setCaptionCues([]);
      if (uploadedAsset.kind === "video") {
        setTrimStart(0);
        setTrimEnd(Math.max(1, Math.floor(uploadedAsset.durationSeconds ?? 30)));
        setBrief((current) => ({ ...current, targetDurationSeconds: Math.max(1, Math.floor(uploadedAsset.durationSeconds ?? 30)) }));
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const analyzeSource = async () => {
    if (!asset) return;
    setAnalyzing(true);
    setError("");
    try {
      const response = await fetch(`/api/assets/${encodeURIComponent(asset.id)}/analyze`, { method: "POST" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Source analysis failed");
      setAnalysis(data.analysis);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Source analysis failed");
    } finally {
      setAnalyzing(false);
    }
  };

  const transcribeSource = async () => {
    if (!asset || !whisperAvailability.available) return;
    setTranscribing(true);
    setError("");
    try {
      const response = await fetch(`/api/assets/${encodeURIComponent(asset.id)}/transcribe`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ language: brief.language || "auto" })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Speech transcription failed.");
      const segments = (data.segments ?? []) as TranscriptSegment[];
      const cues = segments.map((segment) => ({
        text: segment.text,
        startFrame: Math.max(0, Math.floor(segment.startSeconds * timeline.fps)),
        endFrame: Math.max(1, Math.ceil(segment.endSeconds * timeline.fps))
      }));
      setTranscript(segments);
      setCaptionCues(cues);
      setSelectedResourceInfo(`Transcribed ${segments.length} speech segments using local whisper.cpp.`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Speech transcription failed.");
    } finally {
      setTranscribing(false);
    }
  };

  const searchOpusLibrary = async () => {
    if (opusQuery.trim().length < 2) { setError("Enter at least two characters to search the motion library."); return; }
    setOpusSearching(true);
    setError("");
    try {
      const params = new URLSearchParams({ query: opusQuery.trim(), limit: "12" });
      const response = await fetch(`/api/resources/opus?${params.toString()}`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Opus Motion search failed.");
      setOpusResults(data.results ?? []);
      setOpusStats(data.stats ?? null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Opus Motion search failed.");
    } finally {
      setOpusSearching(false);
    }
  };

  const renderOpusPreview = async (motion: OpusMotion, propsText: string, mode: "overlay" | "replace") => {
    setOpusPreviewPath("");
    try {
      const parsedProps: unknown = JSON.parse(propsText);
      if (!parsedProps || typeof parsedProps !== "object" || Array.isArray(parsedProps)) throw new Error("Motion parameters must be a JSON object.");
      if (mode === "overlay" && !motion.overlay) throw new Error("This motion is not transparent-overlay capable.");
      const response = await fetch("/api/resources/opus/preview", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: motion.id, props: parsedProps, mode, aspectRatio: brief.aspectRatio })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Motion preview failed.");
      setOpusPreviewPath(data.assetPath);
      setSelectedResourceInfo(`Rendered preview: ${motion.id} · ${data.durationSeconds}s`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Motion preview failed.");
    }
  };

  const chooseOpusMotion = (motion: OpusMotion) => {
    setSelectedOpusMotion(motion);
    const propsText = JSON.stringify(motion.props ?? {}, null, 2);
    const mode = motion.overlay ? "overlay" : "replace";
    setOpusPropsText(propsText);
    setOpusMode(mode);
    setSelectedResourceInfo(`Opus Motion selected: ${motion.id} · ${motion.overlay ? "transparent overlay" : "full-frame scene"}`);
    void renderOpusPreview(motion, propsText, mode);
  };

  const createPlan = async () => {
    setError("");
    try {
      const response = await fetch("/api/plans", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ brief: { ...brief, targetDurationSeconds: Math.max(1, Math.floor(trimEnd - trimStart)), aspectRatio: brief.aspectRatio, tone: brief.tone, pacing: brief.pacing, goal: brief.goal }, assets: asset ? [asset] : [], analysis })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Could not create edit plan");
      setPlan(data.plan);
      setOpusResults(data.opusSuggestions ?? []);
      setOpusStats(data.opusStats ?? null);
      setSelectedTemplateId((current) => current || data.plan.recommendedTemplateId);
      setSelectedFontId(data.plan.recommendedResources.fontId);
      setSelectedTransitionId(data.plan.recommendedResources.transitionId);
      setSelectedEffectId(data.plan.recommendedResources.textEffectId);
      if (data.plan.recommendedResources.audioId) {
        let audioResource = resources.find((resource) => resource.id === data.plan.recommendedResources.audioId);
        if (!audioResource) {
          const audioResponse = await fetch(`/api/resources?query=${encodeURIComponent(data.plan.recommendedResources.audioId)}`);
          const audioData = await audioResponse.json();
          audioResource = audioData.resources?.find((resource: Resource) => resource.id === data.plan.recommendedResources.audioId);
        }
        if (audioResource) await useResource(audioResource);
      } else {
        setSelectedAudioId("");
        setSelectedAudioPath("");
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not create edit plan");
    }
  };

  const render = async () => {
    if (!asset || asset.kind !== "video") return;
    if (workflowMode === "create" && !visualAssetReady) { setError("Сначала обновите 3D-сцены и Timeline после изменения Scene Plan."); return; }
    setError("");
    setJob(null);
    try {
      let opusMotionProps: Record<string, unknown> | undefined;
      if (selectedOpusMotion) {
        const parsedProps: unknown = JSON.parse(opusPropsText);
        if (!parsedProps || typeof parsedProps !== "object" || Array.isArray(parsedProps)) throw new Error("Opus Motion props must be a JSON object.");
        opusMotionProps = parsedProps as Record<string, unknown>;
        if (opusMode === "overlay" && !selectedOpusMotion.overlay) throw new Error("This motion cannot be used as a transparent overlay. Choose full-frame mode.");
      }
      const response = await fetch("/api/render", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          assetId: asset.id, timeline, title, subtitle, styleId, audioResourceId: selectedAudioId || undefined,
          fontResourceId: selectedFontId, transitionResourceId: selectedTransitionId, effectResourceId: selectedEffectId, templateResourceId: selectedTemplateId || undefined, lutId: selectedLutId,
          aspectRatio: brief.aspectRatio, trimStartSeconds: trimStart, trimEndSeconds: trimEnd,
          captions: previewProps.captions, analysis,
          opusMotionId: selectedOpusMotion?.id, opusMotionProps, opusMotionMode: opusMode, opusMotionOpacity: 0.82,
          brief: { ...brief, targetDurationSeconds: Math.max(1, Math.floor(trimEnd - trimStart)) }
        })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Render could not start");
      setPlan(data.plan);
      setJobId(data.jobId);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Render could not start");
    }
  };

  const applyHookRecipe = (recipeId: string) => {
    const recipe = HOOK_RECIPES.find((item) => item.id === recipeId);
    if (!recipe) return;
    setSelectedHookId(recipeId);
    setTitle(recipe.opening);
    setSubtitle(recipe.visualDirection);
    setCaptionText(recipe.retentionBeat);
    const totalFrames = Math.max(60, timelineDurationFrames(timeline));
    const retentionStart = Math.min(timeline.fps, totalFrames - 2);
    const retentionEnd = Math.max(retentionStart + 1, Math.floor(totalFrames * 0.7));
    const endingStart = Math.min(totalFrames - 1, Math.max(retentionEnd, totalFrames - timeline.fps * 3));
    setCaptionCues([
      { text: recipe.retentionBeat, startFrame: retentionStart, endFrame: retentionEnd },
      { text: recipe.ending, startFrame: endingStart, endFrame: totalFrames }
    ]);
    setSelectedResourceInfo(`Hook recipe applied: ${recipe.name} · ${recipe.category}. Ending pattern added as a final caption cue.`);
  };

  const applyStylePreset = (nextStyleId: string) => {
    const preset = STYLE_LIBRARY.find((style) => style.id === nextStyleId);
    setStyleId(nextStyleId);
    if (preset?.recommendedFontId) setSelectedFontId(preset.recommendedFontId);
    if (preset?.recommendedTransitionId) setSelectedTransitionId(preset.recommendedTransitionId);
    if (preset?.recommendedEffectId) setSelectedEffectId(preset.recommendedEffectId);
    setSelectedResourceInfo(preset ? `Style applied: ${preset.name} · ${preset.license ?? "built-in"}` : "Style selected.");
  };

  const useResource = async (resource: Resource) => {
    try {
      const response = await fetch("/api/resources/apply", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resourceId: resource.id })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Resource could not be applied");
      const application = data.application;
      if (application.kind === "audio") {
        setSelectedAudioId(resource.id);
        setSelectedAudioPath(application.assetPath);
        setSelectedResourceInfo(`Audio asset ready: ${application.assetPath}`);
      } else if (application.kind === "font") {
        setSelectedFontId(resource.id);
        setSelectedResourceInfo(`Font applied: ${application.family} ${application.weight}`);
      } else if (application.kind === "transition") {
        setSelectedTransitionId(resource.id);
        setSelectedResourceInfo(`Transition applied: ${application.transitionId}`);
      } else if (application.kind === "component" && resource.category === "text-effect") {
        const clipOverlayEffects = ["kinetic-title", "word-reveal", "caption-pop", "lower-third", "local-glitch-text", "local-kinetic-word-stack", "local-lower-third-glass-card"];
        if (clipOverlayEffects.includes(resource.id)) {
          setSelectedEffectId(resource.id);
          setSelectedResourceInfo(`Text effect applied: ${application.componentName}`);
        } else {
          setSelectedResourceInfo(`Standalone animation resolved: ${application.componentName}. Available as a Remotion composition; not yet overlaid on the single-clip timeline.`);
        }
      } else if (application.kind === "style") {
        applyStylePreset(application.styleId);
      } else if (application.kind === "lut") {
        setSelectedLutId(application.lutId);
        setSelectedResourceInfo(`Export LUT selected: ${resource.name}. Applied during final MP4 export.`);
      } else if (application.kind === "component" && resource.category === "motion-effect") {
        setSelectedEffectId(resource.id);
        setSelectedResourceInfo(`Motion effect applied: ${resource.name} · ${resource.verificationStatus ?? "INTEGRATED"}`);
      } else if (application.kind === "template") {
        setSelectedTemplateId(resource.id);
        setSelectedResourceInfo(`Template composition available (standalone template mode): ${application.compositionId}`);
      } else {
        setSelectedResourceInfo(`Component resolved: ${application.componentName ?? resource.name}`);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Resource could not be applied");
    }
  };

  return <div className="studio-shell">
    <header className="topbar">
      <div className="brand-mark">VS</div>
      <div className="brand-copy"><strong>VIDEO_STUDIO</strong><span>AI editing workspace</span></div>
      <div className="topbar-spacer" />
      <div className="mode-switch"><button className={mode === "editor" && workflowMode === "create" ? "active" : ""} onClick={() => { setMode("editor"); setWorkflowMode("create"); setStyleId("3d-explainer"); }}>AI Video</button><button className={mode === "editor" && workflowMode === "manual" ? "active" : ""} onClick={() => { setMode("editor"); setWorkflowMode("manual"); setStyleId((current) => current === "3d-explainer" ? "creator-fast-cut" : current); }}>Manual Editor</button><button className={mode === "showcase" ? "active" : ""} onClick={() => setMode("showcase")}>Project Showcase</button></div>
      <select className="search-input" aria-label="Open saved project" value={activeProjectId} onChange={(event) => void openSavedProject(event.target.value)} style={{ maxWidth: 220 }}>
        <option value="">New / unsaved project</option>
        {savedProjects.map((project) => <option key={project.id} value={project.id}>{project.name}</option>)}
      </select>
      <button className="secondary-button" disabled={savingProject} onClick={() => void saveCurrentProject()}>{savingProject ? "Saving…" : "Save project"}</button>
      <div className={`system-status ${health}`}><i />{health === "ready" ? "Media engine ready" : health === "warning" ? "FFmpeg unavailable" : "Checking engine"}</div>
    </header>

    {mode === "editor" ? <main className="workspace">
      <aside className="left-panel panel">
        <div className="panel-heading"><div><span className="eyebrow">01 / SOURCE</span><h2>Media</h2></div><span className="count-pill">{assets.length} files</span></div>
        <label className="upload-zone">
          <input type="file" accept="video/*,audio/*" onChange={(e) => upload(e.target.files?.[0])} />
          <span className="upload-icon">↑</span>
          <strong>{uploading ? "Uploading…" : "Import media"}</strong>
          <small>MP4, MOV, WebM, MP3, WAV · imports add timeline clips</small>
        </label>
        {assets.map((item) => <div className="asset-card" key={item.id}>
          <div className="asset-thumb">{item.kind === "audio" ? "♫" : "▶"}</div>
          <div className="asset-meta"><strong>{item.id}</strong><small>{item.kind} · {item.durationSeconds?.toFixed(1) ?? "—"} sec · {item.width ?? "?"}×{item.height ?? "?"}</small></div>
          <button className="icon-button" onClick={() => { setAssets((current) => current.filter((entry) => entry.id !== item.id)); setTimeline((current) => ({ ...current, tracks: current.tracks.map((track) => ({ ...track, clips: track.clips.filter((clip) => clip.assetId !== item.id) })) })); if (asset?.id === item.id) setAsset(assets.find((entry) => entry.kind === "video" && entry.id !== item.id) ?? null); }} title="Remove source and timeline clips">×</button>
        </div>)}
        {asset && <button className="secondary-button full analyze-button" disabled={analyzing} onClick={analyzeSource}>{analyzing ? "Analyzing shots and silence…" : "Analyze source with FFmpeg"}</button>}
        {asset && <button className="secondary-button full analyze-button" disabled={!whisperAvailability.available || transcribing} onClick={() => void transcribeSource()}>{transcribing ? "Transcribing speech locally…" : "Transcribe speech (local Whisper)"}</button>}
        {!whisperAvailability.available && <small className="engine-hint">{whisperAvailability.reason ?? "Configure whisper.cpp to enable local speech transcription."}</small>}
        {transcript.length > 0 && <div className="analysis-summary"><strong>{transcript.length} timestamped transcript segments</strong><small>{transcript.slice(0, 3).map((segment) => segment.text).join(" · ")}</small></div>}
        {analysis && <div className="analysis-summary"><strong>{analysis.sceneChanges.length + 1} detected shots</strong><span>{analysis.silences.length} quiet intervals · FFmpeg</span><small>{analysis.sceneChanges.slice(0, 6).map((scene) => scene.timeSeconds.toFixed(1) + "s").join(" · ") || "No scene boundaries detected"}</small></div>}
        <div className="section-divider" />
        <div className="panel-heading"><div><span className="eyebrow">02 / EDIT BRIEF</span><h2>Direction</h2></div></div>
        <label className="field-label">Project title<input value={brief.projectTitle} onChange={(e) => updateBrief("projectTitle", e.target.value)} /></label>
        <div className="field-grid">
          <label className="field-label">Platform<select value={brief.platform} onChange={(e) => updateBrief("platform", e.target.value)}><option value="youtube-shorts">YouTube Shorts</option><option value="tiktok">TikTok</option><option value="instagram-reels">Instagram Reels</option><option value="youtube">YouTube</option><option value="web">Web</option></select></label>
          <label className="field-label">Goal<select value={brief.goal} onChange={(e) => updateBrief("goal", e.target.value)}><option value="promotion">Promotion</option><option value="storytelling">Storytelling</option><option value="education">Education</option><option value="documentary">Documentary</option><option value="recap">Recap</option><option value="portfolio">Portfolio</option></select></label>
        </div>
        <label className="field-label">Audience<input value={brief.audience} onChange={(e) => updateBrief("audience", e.target.value)} /></label>
        <div className="field-grid">
          <label className="field-label">Aspect ratio<select value={brief.aspectRatio} onChange={(e) => updateBrief("aspectRatio", e.target.value)}><option value="9:16">9:16 vertical</option><option value="16:9">16:9 landscape</option><option value="1:1">1:1 square</option><option value="4:5">4:5 portrait</option></select></label>
          <label className="field-label">Language<input value={brief.language} onChange={(e) => updateBrief("language", e.target.value)} /></label>
        </div>
        <label className="field-label">Visual style<select value={styleId} disabled={workflowMode === "create"} onChange={(e) => applyStylePreset(e.target.value)}>{STYLE_LIBRARY.map((style) => <option key={style.id} value={style.id}>{style.name}</option>)}</select></label>
        {selectedStyle && <p className="style-description">{selectedStyle.description}</p>}{workflowMode === "create" && <small className="engine-hint">Для автоматического визуального рендера в этом этапе доступен профиль 3D Explainer. Остальные стили работают в ручном монтаже с вашими материалами.</small>}
        <label className="field-label">Color grading LUT (final export)<select value={selectedLutId} onChange={(e) => setSelectedLutId(e.target.value)}><option value="none">No LUT</option><option value="cinematic-neutral">Cinematic Neutral</option><option value="warm-film">Warm Film</option><option value="teal-orange">Teal & Orange</option></select></label>
        <p className="style-description">LUT is applied to the exported MP4 after Remotion rendering; the live preview remains ungraded.</p>
        <label className="field-label">Opening hook & story recipe<select value={selectedHookId} onChange={(e) => applyHookRecipe(e.target.value)}>{HOOK_RECIPES.map((recipe) => <option key={recipe.id} value={recipe.id}>{recipe.name} · {recipe.category}</option>)}</select></label>
        {HOOK_RECIPES.find((recipe) => recipe.id === selectedHookId) && <p className="style-description">{HOOK_RECIPES.find((recipe) => recipe.id === selectedHookId)!.retentionBeat}<br />Ending: {HOOK_RECIPES.find((recipe) => recipe.id === selectedHookId)!.ending}</p>}
        <section className="scene-director-form">
          <div className="panel-heading"><div><span className="eyebrow">SCRIPT DIRECTOR · STAGE 1</span><h2>Script → Scenes</h2></div><span className="count-pill">RU / local</span></div>
          <label className="field-label">Сценарий на русском<textarea rows={7} maxLength={12000} value={scriptInput} onChange={(event) => setScriptInput(event.target.value)} placeholder="Вставьте сценарий целиком. Разделяйте смысловые фразы точками или абзацами…" /></label>
          <div className="scene-script-meta"><span>{scriptInput.length.toLocaleString("ru-RU")} / 12 000</span><span>5–600 сек.</span></div>
          <label className="field-label">Целевая длительность, секунд<input type="number" min={5} max={600} step={1} value={sceneTargetDuration} onChange={(event) => setSceneTargetDuration(Number(event.target.value))} /></label>
          <button className="secondary-button full" disabled={!scriptInput.trim() || scriptInput.length > 12000 || !Number.isInteger(sceneTargetDuration) || sceneTargetDuration < 5 || sceneTargetDuration > 600} onClick={generateScriptScenePlan}>Generate Scene Plan</button>
          <small className="engine-hint">План создаётся детерминированными правилами с использованием выбранного стиля и Hook Recipe — это не LLM. Текст диктора сохраняется в проекте; синтез голоса в Stage 1 не входит.</small>
        </section>
        <div className="field-grid">
          <label className="field-label">Tone<select value={brief.tone} onChange={(e) => updateBrief("tone", e.target.value)}><option value="cinematic">Cinematic</option><option value="energetic">Energetic</option><option value="calm">Calm</option><option value="emotional">Emotional</option><option value="premium">Premium</option><option value="playful">Playful</option><option value="documentary">Documentary</option><option value="minimal">Minimal</option></select></label>
          <label className="field-label">Pacing<select value={brief.pacing} onChange={(e) => updateBrief("pacing", e.target.value)}><option value="slow">Slow</option><option value="balanced">Balanced</option><option value="fast">Fast</option><option value="dynamic">Dynamic</option></select></label>
        </div>
        <button className="secondary-button full" onClick={createPlan}>Generate edit plan</button>
      </aside>

      <section className="center-panel">
        {workflowMode === "create" && <section className="prompt-creator-panel">
          <div className="timeline-title"><div><span className="eyebrow">ONE PROMPT → VIDEO</span><strong>Опиши ролик одним запросом</strong></div><span className="count-pill">3D Explainer</span></div>
          <label className="field-label">Что нужно создать?<textarea rows={3} maxLength={2000} value={promptInput} onChange={(event) => setPromptInput(event.target.value)} placeholder="Например: объясни, как работает приложение для продуктивности..." /></label>
          <div className="field-grid">
            <label className="field-label">Длительность, секунд<input type="number" min={8} max={120} value={sceneTargetDuration} onChange={(event) => setSceneTargetDuration(Math.max(8, Math.min(120, Number(event.target.value) || 8)))} /></label>
            <label className="field-label">Формат<select value="9:16" disabled><option value="9:16">Vertical 9:16</option></select></label>
          </div>
          <button className="primary-button full" disabled={creatingFromPrompt || promptInput.trim().length < 8} onClick={() => void createFromPrompt()}>{creatingFromPrompt ? "Создаём сценарий и 3D-сцены…" : "Создать видео по запросу"}</button>
          <small className="engine-hint">Сценарий формируется локальными правилами, не LLM. Персонаж и студия — процедурная 3D-сцена, рендерится локально; озвучка пока текстовая.</small>
          {scriptInput && <label className="field-label">Сгенерированный сценарий — можно отредактировать<textarea rows={6} value={scriptInput} onChange={(event) => { setScriptInput(event.target.value); setVisualAssetReady(false); }} /></label>}
        </section>}
        <div className="preview-header"><div><span className="eyebrow">LIVE COMPOSITION</span><h2>Editor preview</h2></div><span className="format-pill">{brief.aspectRatio}</span></div>
        <div className="preview-frame" style={{ aspectRatio: `${outputSize[0]} / ${outputSize[1]}` }}>
          {workflowMode === "create" && scenePlan && !asset ? <Player component={ThreeDExplainer} inputProps={{ scenes: scenePlan.scenes.map((scene) => ({ id: scene.id, index: scene.index, purpose: scene.purpose, onScreenText: scene.onScreenText, narration: scene.narration, durationFrames: scene.durationFrames })), outputWidth: outputSize[0], outputHeight: outputSize[1], fps: scenePlan.fps, showTextOverlays: true } satisfies ThreeDExplainerProps} durationInFrames={Math.max(30, scenePlan.scenes.reduce((sum, scene) => sum + scene.durationFrames, 0))} fps={scenePlan.fps} compositionWidth={outputSize[0]} compositionHeight={outputSize[1]} controls style={{ width: "100%", height: "100%" }} /> : <Player ref={playerRef} component={EditorVideo} inputProps={previewProps} durationInFrames={Math.max(30, timelineDurationFrames(timeline))} initialFrame={Math.min(playheadFrame, Math.max(0, timelineDurationFrames(timeline) - 1))} fps={previewProps.fps} compositionWidth={previewProps.outputWidth} compositionHeight={previewProps.outputHeight} controls style={{ width: "100%", height: "100%" }} />}
        </div>
        {scenePlan && <section className="scene-plan-panel">
          <div className="timeline-title"><div><span className="eyebrow">SCENE PLAN · {scenePlan.providerLabel}</span><strong>{scenePlan.scenes.length} сцен · {scenePlan.targetDurationSeconds}s · {scenePlan.fps} FPS</strong></div><span className="count-pill">{scenePlan.styleId}</span></div>
          <div className="scene-plan-list">
            {scenePlan.scenes.map((scene) => <article className="scene-plan-card" key={scene.id}>
              <div className="scene-plan-heading"><strong>Сцена {scene.index} · {scene.purpose}</strong><span>{scene.durationSeconds.toFixed(2)}s</span></div>
              {scene.hook && <small className="engine-hint">Hook: {scene.hook}</small>}
              <label className="field-label">Текст на экране<input value={scene.onScreenText} maxLength={90} onChange={(event) => editScene(scene.id, { onScreenText: event.target.value })} /></label>
              <label className="field-label">Текст дикторской речи<textarea rows={2} maxLength={2000} value={scene.narration} onChange={(event) => editScene(scene.id, { narration: event.target.value })} /></label>
              <label className="field-label">Визуальное направление<textarea rows={2} value={scene.visualDirection} onChange={(event) => editScene(scene.id, { visualDirection: event.target.value })} /></label>
              <label className="field-label">Длительность, секунд<input type="number" min={1 / scenePlan.fps} max={scenePlan.targetDurationSeconds} step={0.1} value={scene.durationSeconds} onChange={(event) => {
                const value = Number(event.target.value);
                if (Number.isFinite(value) && value > 0) {
                  try { resizeScene(scene.id, value); } catch (e) { setError(e instanceof Error ? e.message : "Не удалось изменить длительность сцены."); }
                }
              }} /></label>
            </article>)}
          </div>
          <div className="scene-plan-actions">
            <button className="secondary-button" onClick={workflowMode === "create" ? regenerateSceneVisuals : generateScriptScenePlan} disabled={creatingFromPrompt}>{workflowMode === "create" ? "Обновить 3D-сцены и Timeline" : "Regenerate plan"}</button>
            <button className="primary-button" disabled={!scenePlanIsCurrent || !asset || asset.kind !== "video" || (workflowMode === "create" && !visualAssetReady) || scenePlan.scenes.some((scene) => !scene.onScreenText.trim() || !scene.narration.trim() || !scene.visualDirection.trim())} onClick={applyScenePlan}>Apply to existing Timeline</button>
          </div>
          {!scenePlanIsCurrent && <small className="engine-hint">Сценарий, длительность, стиль или Hook Recipe изменились. Пересоздайте Scene Plan перед применением.</small>}
          {!asset && <small className="engine-hint">Для AI-режима создайте локальный 3D-видеофайл. Для ручного режима импортируйте своё видео. Оба режима используют реальный assetId в Render API.</small>}{workflowMode === "create" && !visualAssetReady && asset && <small className="engine-hint">Scene Plan изменён. Обновите 3D-сцены и Timeline перед экспортом.</small>}
          {asset && asset.durationSeconds !== undefined && asset.durationSeconds + 0.05 < scenePlan.targetDurationSeconds && <small className="engine-hint">Исходный файл короче целевой длительности. Загрузите видео не короче {scenePlan.targetDurationSeconds} секунд.</small>}
        </section>}
        <div className="title-controls">
          <label className="field-label">Main title<input value={title} onChange={(e) => setTitle(e.target.value)} /></label>
          <label className="field-label">Subtitle<input value={subtitle} onChange={(e) => setSubtitle(e.target.value)} /></label>
        </div>
        <label className="field-label">Caption overlay<input value={captionText} onChange={(e) => setCaptionText(e.target.value)} placeholder="Add one caption line for the clip…" /></label>
        <div className="timeline-panel">
          <div className="timeline-title"><div><span className="eyebrow">TIMELINE</span><strong>Multi-track composition · {timeline.fps} FPS</strong></div><span className="count-pill">{timelineSeconds.toFixed(1)} sec</span></div>
          <div className="timeline-toolbar">
            <label>Zoom <input aria-label="Timeline zoom" type="range" min="1" max="4" step="0.25" value={timelineZoom} onChange={(event) => setTimelineZoom(Number(event.target.value))} /></label>
            <label>Playhead <input aria-label="Timeline playhead" type="range" min="0" max={Math.max(1, timelineDurationFrames(timeline) - 1)} value={Math.min(playheadFrame, Math.max(0, timelineDurationFrames(timeline) - 1))} onChange={(event) => { const frame = Number(event.target.value); setPlayheadFrame(frame); playerRef.current?.seekTo(frame); }} /></label>
            <span>{(playheadFrame / timeline.fps).toFixed(2)}s</span>
          </div>
          <div className="timeline-scroll">
            {timeline.tracks.filter((track) => track.kind !== "subtitle").map((track) => <div className="timeline-track" key={track.id}><div className="track-label">{track.id}<button className="track-mute-button" aria-label={`${track.muted ? "Unmute" : "Mute"} ${track.name}`} onClick={() => setTimeline((current) => ({ ...current, tracks: current.tracks.map((item) => item.id === track.id ? { ...item, muted: !item.muted } : item) }))}>{track.muted ? "Unmute" : "Mute"}</button></div><div className="timeline-clips" style={{ minWidth: `${timelineZoom * 100}%` }}>{track.clips.map((clip) => <button key={clip.id} style={{ left: `${clip.startFrame / Math.max(1, timelineDurationFrames(timeline)) * 100}%`, width: `${Math.max(4, clip.durationFrames / Math.max(1, timelineDurationFrames(timeline)) * 100)}%` }} className={`clip-block ${clip.kind === "audio" || track.muted ? "audio-clip" : ""} ${selectedTimelineClipId === clip.id ? "selected" : ""}`} onClick={() => { setSelectedTimelineClipId(clip.id); setPlayheadFrame(clip.startFrame); playerRef.current?.seekTo(clip.startFrame); }}><span>{assets.find((item) => item.id === clip.assetId)?.id ?? clip.assetId}</span><small>{(clip.durationFrames / timeline.fps).toFixed(1)}s · {clip.kind}</small></button>)}{!track.clips.length && <span className="empty-resources">Empty track</span>}</div></div>)}
          </div>
          <div className="subtitle-lane">
            <div className="subtitle-lane-heading"><strong>Subtitle lane · {captionCues.length} cues</strong><button className="secondary-button" onClick={() => setCaptionCues((current) => [...current, { text: "Новый титр", startFrame: current.length ? current[current.length - 1]!.endFrame : 0, endFrame: Math.min(timelineDurationFrames(timeline), (current.length ? current[current.length - 1]!.endFrame : 0) + timeline.fps * 2) }])}>+ Add subtitle</button></div>
            {captionCues.length === 0 && <span className="empty-resources">No subtitle cues yet. Add one or generate captions from a transcript.</span>}
            {captionCues.map((cue, index) => <div className="subtitle-cue" key={index}>
              <input aria-label={`Subtitle ${index + 1} text`} value={cue.text} onChange={(event) => setCaptionCues((current) => current.map((item, cueIndex) => cueIndex === index ? { ...item, text: event.target.value } : item))} />
              <label>In <input aria-label={`Subtitle ${index + 1} start`} type="number" min="0" step="0.1" value={(cue.startFrame / timeline.fps).toFixed(1)} onChange={(event) => setCaptionCues((current) => current.map((item, cueIndex) => cueIndex === index ? { ...item, startFrame: Math.max(0, Math.round(Number(event.target.value) * timeline.fps)) } : item))} /></label>
              <label>Out <input aria-label={`Subtitle ${index + 1} end`} type="number" min="0.1" step="0.1" value={(cue.endFrame / timeline.fps).toFixed(1)} onChange={(event) => setCaptionCues((current) => current.map((item, cueIndex) => cueIndex === index ? { ...item, endFrame: Math.max(item.startFrame + 1, Math.round(Number(event.target.value) * timeline.fps)) } : item))} /></label>
              <button className="icon-button" aria-label={`Delete subtitle ${index + 1}`} onClick={() => setCaptionCues((current) => current.filter((_, cueIndex) => cueIndex !== index))}>×</button>
            </div>)}
          </div>
          <div className="timeline-edit-actions">
            <button className="secondary-button" disabled={!selectedTimelineClipId} onClick={() => { const clip = timeline.tracks.flatMap((track) => track.clips).find((item) => item.id === selectedTimelineClipId); if (!clip) return; setTimeline(splitTimelineClip(timeline, clip.id, clip.startFrame + Math.floor(clip.durationFrames / 2))); setSelectedTimelineClipId(`${clip.id}-a`); }}>Split</button>
            <button className="secondary-button" disabled={!selectedTimelineClipId} onClick={() => setTimeline((current) => { const clip = current.tracks.flatMap((track) => track.clips).find((item) => item.id === selectedTimelineClipId); return clip ? duplicateTimelineClip(current, clip.id, clip.durationFrames) : current; })}>Duplicate</button>
            <button className="secondary-button" disabled={!selectedTimelineClipId} onClick={() => setTimeline((current) => { const clip = current.tracks.flatMap((track) => track.clips).find((item) => item.id === selectedTimelineClipId); return clip ? moveTimelineClip(current, clip.id, clip.startFrame + current.fps) : current; })}>Move +1s</button>
            <button className="secondary-button" disabled={!selectedTimelineClipId} onClick={() => setTimeline((current) => { const clip = current.tracks.flatMap((track) => track.clips).find((item) => item.id === selectedTimelineClipId); return clip ? moveTimelineClip(current, clip.id, Math.max(0, clip.startFrame - Math.floor(current.fps / 2))) : current; })}>Overlap previous 0.5s</button>
            <button className="secondary-button" disabled={!selectedTimelineClipId} onClick={() => { setTimeline((current) => deleteTimelineClip(current, selectedTimelineClipId)); setSelectedTimelineClipId(""); }}>Delete</button>
          </div>
          {timeline.tracks.some((track) => track.kind === "video" && track.clips.length > 0) ? <div className="timeline-edit-actions">
            <button className="secondary-button" disabled={!selectedTimelineClipId} onClick={() => setTimeline((current) => { const clip = current.tracks.flatMap((track) => track.clips).find((item) => item.id === selectedTimelineClipId); return clip ? trimTimelineClip(current, clip.id, { durationFrames: Math.max(1, clip.durationFrames - Math.max(1, Math.floor(current.fps / 2))) }) : current; })}>Trim 0.5s</button>
            <button className="secondary-button" disabled={!selectedTimelineClipId} onClick={() => setTimeline((current) => { const clip = current.tracks.flatMap((track) => track.clips).find((item) => item.id === selectedTimelineClipId); const amount = Math.max(1, Math.floor(current.fps / 2)); return clip && clip.durationFrames > amount ? trimTimelineClip(current, clip.id, { startFrame: clip.startFrame + amount, durationFrames: clip.durationFrames - amount }) : current; })}>Trim head 0.5s</button>
          </div> : <div className="trim-controls">
            <label>In <input type="number" min="0" step="0.1" value={trimStart} onChange={(e) => setTrimStart(Math.min(trimEnd - 0.1, Math.max(0, Number(e.target.value))))} /></label>
            <label>Out <input type="number" min="0.1" step="0.1" value={trimEnd} onChange={(e) => setTrimEnd(Math.min(asset?.durationSeconds ?? Infinity, Math.max(trimStart + 0.1, Number(e.target.value))))} /></label>
          </div>}
        </div>
        <div className="render-bar">
          <div>{job && <><strong>{job.status === "completed" ? "Render complete" : job.status === "failed" ? "Render failed" : "Rendering…"}</strong><div className="progress"><span style={{ width: `${Math.round(job.progress * 100)}%` }} /></div></>}</div>
          <button className="primary-button" disabled={!asset || uploading || (job?.status === "rendering" || job?.status === "queued")} onClick={render}>{job?.status === "rendering" ? "Rendering…" : "Render video"} <span>↗</span></button>
        </div>
        {job?.status === "completed" && job.url && <div className="render-result"><div className="result-heading"><strong>Rendered output</strong><a href={job.url} download>Download MP4 ↗</a></div><video controls src={job.url} /></div>}
        {job?.status === "failed" && <div className="error-banner">{job.error}</div>}
        {plan && <div className="plan-summary"><span className="eyebrow">AUTO EDIT PLAN</span><strong>Recommended template: {plan.recommendedTemplateId}</strong>{selectedTemplateId && <small>Selected composition: {selectedTemplateId}</small>}<small>{plan.steps.length} editing steps · {Object.values(plan.resources).flat().length} resources available</small></div>}
      </section>

      <aside className="right-panel panel">
        <div className="panel-heading"><div><span className="eyebrow">03 / RESOURCE LIBRARY</span><h2>Assets</h2></div><span className="count-pill">{librarySize}</span></div>
        <input className="search-input" placeholder="Search templates, fonts, sounds…" value={query} onChange={(e) => setQuery(e.target.value)} />
        <div className="category-tabs">{categories.map((c) => <button key={c} className={category === c ? "active" : ""} onClick={() => setCategory(c)}>{c === "all" ? "All" : c.replace("-", " ")}</button>)}</div>
        <div className="selection-note">{selectedResourceInfo ? <span>{selectedResourceInfo}</span> : selectedAudioId ? <span>Audio selected: <b>{selectedAudioId}</b></span> : "Choose a sound, font, effect or template to add it to the edit plan."}</div>
        <section className="opus-library-panel">
          <div className="resource-top"><strong>Opus Motion · {opusStats?.motions ?? "catalog"} motions</strong><span className="resource-status integrated-code">MIT code</span></div>
          {opusStats && <small className="opus-stats">{opusStats.styles} styles · {opusStats.transitions} transitions · {opusStats.recipes} recipes</small>}
          <div className="opus-search-row">
            <input className="search-input" placeholder="cinematic title, confetti, 3D…" value={opusQuery} onChange={(e) => setOpusQuery(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") void searchOpusLibrary(); }} />
            <button className="secondary-button" disabled={opusSearching} onClick={searchOpusLibrary}>{opusSearching ? "Searching…" : "Search"}</button>
          </div>
          <div className="opus-results">
            {opusResults.map((motion) => <article className="resource-item" key={motion.id}>
              <div className="resource-top"><span className="resource-category">{motion.category ?? "motion"}</span><span className="resource-status">{motion.overlay ? "overlay" : "scene"}</span></div>
              <strong>{motion.title ?? motion.id}</strong>
              <small>{motion.id} · relevance {motion.score}</small>
              <small>{motion.why?.slice(0, 2).join(" · ")}</small>
              <div className="resource-actions"><a href="https://github.com/GovinduSasanka/opus-motion-library" target="_blank" rel="noreferrer">MIT source ↗</a><button onClick={() => chooseOpusMotion(motion)}>Use in edit</button></div>
            </article>)}
            {!opusResults.length && <small className="empty-resources">Search the upstream motion catalog to discover executable effects.</small>}
          </div>
          {selectedOpusMotion && <div className="opus-selected">
            <strong>Applied motion: {selectedOpusMotion.id}</strong>
            <label className="field-label">Layer mode<select value={opusMode} onChange={(e) => setOpusMode(e.target.value as "overlay" | "replace")}><option value="overlay" disabled={!selectedOpusMotion.overlay}>Transparent overlay</option><option value="replace">Full-frame scene</option></select></label>
            <label className="field-label">Motion parameters (JSON)<textarea rows={5} value={opusPropsText} onChange={(e) => setOpusPropsText(e.target.value)} /></label>
            <button className="secondary-button full" onClick={() => { if (selectedOpusMotion) void renderOpusPreview(selectedOpusMotion, opusPropsText, opusMode); }}>Refresh rendered preview</button>
            <button className="secondary-button full" onClick={() => { setSelectedOpusMotion(null); setOpusPreviewPath(""); setOpusPropsText("{}"); }}>Remove motion layer</button>
          </div>}
        </section>
        <div className="resource-list">
          {resources.map((resource) => <article className="resource-item" key={resource.id}>
            <div className="resource-top"><span className="resource-category">{resource.category}</span><span className={`resource-status ${resource.status}`}>{resource.verificationStatus ?? resource.status}</span></div>
            <strong>{resource.name}</strong>
            <small>{resource.license}</small>
            <div className="resource-actions"><a href={resource.source} target="_blank" rel="noreferrer">Source ↗</a><button disabled={resource.status === "reference-only" || resource.status === "pending-verification"} onClick={() => useResource(resource)}>Use</button></div>
          </article>)}
          {!resources.length && <div className="empty-resources">No matching resources.</div>}
        </div>
      </aside>
    </main> : <main className="showcase-workspace">
      <section className="showcase-controls panel">
        <div className="panel-heading"><div><span className="eyebrow">PROJECT SHOWCASE</span><h2>Research a product</h2></div><span className="count-pill">BRAG-inspired</span></div>
        <p className="style-description">Create a promotional video about a website, application or public GitHub repository. Research is based on public metadata and visible project documentation; review all claims before publishing.</p>
        <label className="field-label">Website or GitHub repository URL<input value={showcaseUrl} onChange={(e) => setShowcaseUrl(e.target.value)} placeholder="https://github.com/owner/project or https://your-site.com" /></label>
        <button className="primary-button full" disabled={showcaseResearching || !showcaseUrl.trim()} onClick={() => void researchShowcase()}>{showcaseResearching ? "Researching project…" : "Research and draft story"}</button>
        {showcaseResearch && <>
          <div className="showcase-research-meta"><span>{showcaseResearch.sourceType === "github" ? "GitHub repository" : "Public website"}</span>{showcaseResearch.stars !== undefined && <span>★ {showcaseResearch.stars}</span>}{showcaseResearch.license && <span>{showcaseResearch.license}</span>}</div>
          {showcaseResearch.researchNotes.map((note) => <small className="engine-hint" key={note}>{note}</small>)}
          {showcaseResearch.ogImageUrl && <small className="engine-hint">Open Graph image found: <a href={showcaseResearch.ogImageUrl} target="_blank" rel="noreferrer">view source image ↗</a></small>}
        </>}
        <label className="field-label">Project name<input value={showcaseName} onChange={(e) => setShowcaseName(e.target.value)} /></label>
        <label className="field-label">Tagline<input value={showcaseTagline} onChange={(e) => setShowcaseTagline(e.target.value)} /></label>
        <label className="field-label">Description<textarea rows={3} value={showcaseDescription} onChange={(e) => setShowcaseDescription(e.target.value)} /></label>
        <label className="field-label">Feature points (one per line)<textarea rows={5} value={showcaseFeaturesText} onChange={(e) => setShowcaseFeaturesText(e.target.value)} /></label>
        <label className="field-label">Add product screenshots<input type="file" accept="image/png,image/jpeg,image/webp" disabled={showcaseUploading || showcaseScreenshotIds.length >= 4} onChange={(e) => void uploadShowcaseImage(e.target.files?.[0])} /></label>
        <div className="showcase-image-list">{showcaseScreenshotIds.map((id) => <div className="showcase-image" key={id}><img src={`/uploads/${id}`} alt="Project screenshot" /><button className="icon-button" onClick={() => setShowcaseScreenshotIds((current) => current.filter((item) => item !== id))}>×</button></div>)}</div>
        <label className="field-label">Music track<select value={showcaseAudioPath} onChange={(e) => setShowcaseAudioPath(e.target.value)}><option value="">No music</option>{assets.filter((item) => item.kind === "audio").map((item) => <option key={item.id} value={item.path}>{item.id}</option>)}</select></label>
        <div className="field-grid"><label className="field-label">Aspect ratio<select value={showcaseAspectRatio} onChange={(e) => setShowcaseAspectRatio(e.target.value)}><option value="9:16">9:16 · Shorts / TikTok</option><option value="16:9">16:9 · YouTube</option><option value="1:1">1:1 · Square</option><option value="4:5">4:5 · Feed</option></select></label><label className="field-label">Duration<select value={showcaseDuration} onChange={(e) => setShowcaseDuration(Number(e.target.value))}><option value={15}>15 sec</option><option value={24}>24 sec</option><option value={30}>30 sec</option><option value={45}>45 sec</option></select></label></div>
        <label className="field-label">Accent color<input type="color" value={showcaseAccent} onChange={(e) => setShowcaseAccent(e.target.value)} /></label>
        <button className="primary-button full" disabled={!showcaseResearch || job?.status === "rendering" || job?.status === "queued"} onClick={() => void renderShowcase()}>Render Project Showcase ↗</button>
        <small className="engine-hint">Draft generation is metadata/rules-based, not an external LLM. No paid AI service is called.</small>
      </section>
      <section className="showcase-preview-panel panel">
        <div className="preview-header"><div><span className="eyebrow">PROMOTIONAL VIDEO</span><h2>Project Showcase</h2></div><span className="format-pill">{showcaseAspectRatio} · {showcaseDuration}s</span></div>
        <div className="showcase-player" style={{ aspectRatio: `${showcaseSize[0]} / ${showcaseSize[1]}` }}><Player component={ProjectShowcase} inputProps={showcaseProps} durationInFrames={showcaseDuration * 30} fps={30} compositionWidth={showcaseSize[0]} compositionHeight={showcaseSize[1]} controls style={{ width: "100%", height: "100%" }} /></div>
        {showcaseBeats.length > 0 && <div className="showcase-beats"><span className="eyebrow">STORYBOARD · RULES-BASED DRAFT</span>{showcaseBeats.map((beat) => <article key={beat.id}><div><strong>{beat.label}</strong><small>{beat.durationSeconds}s</small></div><p>{beat.narration}</p></article>)}</div>}
        {job && <div className="render-bar"><div><strong>{job.status === "completed" ? "Showcase render complete" : job.status === "failed" ? "Render failed" : "Rendering showcase…"}</strong><div className="progress"><span style={{ width: `${Math.round(job.progress * 100)}%` }} /></div></div></div>}
        {job?.status === "completed" && job.url && <div className="render-result"><div className="result-heading"><strong>Project Showcase MP4</strong><a href={job.url} download>Download MP4 ↗</a></div><video controls src={job.url} /></div>}
        {job?.status === "failed" && <div className="error-banner">{job.error}</div>}
      </section>
    </main>}
    {error && <div className="toast-error">{error}<button onClick={() => setError("")}>×</button></div>}
  </div>;
};
