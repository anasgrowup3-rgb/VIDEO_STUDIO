import React, { useEffect, useMemo, useState } from "react";
import { Player } from "@remotion/player";
import { FONT_CATALOG } from "../assets/fonts";
import { EditorVideo, type EditorVideoProps } from "../remotion/EditorVideo";
import { STYLE_LIBRARY } from "../styles/library";

type Asset = { id: string; path: string; kind: string; durationSeconds?: number; width?: number; height?: number; fps?: number; url: string };
type Resource = { id: string; name: string; category: string; status: string; license: string; source: string; apply: string; testComposition?: string };
type Plan = { recommendedTemplateId: string; recommendedTransitionId: string; recommendedTextEffectId: string; recommendedFontId: string; recommendedAudioId: string | null; resources: Record<string, string[]>; steps: Array<{id:string;action:string;rationale:string}> };
type MediaAnalysis = { sceneChanges: Array<{ timeSeconds: number }>; silences: Array<{ startSeconds: number; endSeconds: number }>; analyzedAt: string; engine: "FFmpeg" };
type RenderJob = { status: "queued" | "rendering" | "completed" | "failed"; progress: number; url?: string; error?: string };
type TemplatePreview = { url: string; width: number; height: number };

const categories = ["all", "template", "font", "transition", "text-effect", "3d", "audio"];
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
  const [asset, setAsset] = useState<Asset | null>(null);
  const [uploading, setUploading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<MediaAnalysis | null>(null);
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
  const [selectedTemplateId, setSelectedTemplateId] = useState("");
  const [templatePreview, setTemplatePreview] = useState<TemplatePreview | null>(null);
  const [templatePreviewLoading, setTemplatePreviewLoading] = useState(false);
  const [styleId, setStyleId] = useState("creator-fast-cut");
  const [title, setTitle] = useState("A story worth watching");
  const [subtitle, setSubtitle] = useState("VIDEO STUDIO");
  const [captionText, setCaptionText] = useState("");
  const [trimStart, setTrimStart] = useState(0);
  const [trimEnd, setTrimEnd] = useState(30);
  const [brief, setBrief] = useState(defaults);
  const [plan, setPlan] = useState<Plan | null>(null);
  const [jobId, setJobId] = useState("");
  const [job, setJob] = useState<RenderJob | null>(null);
  const [health, setHealth] = useState<"checking" | "ready" | "warning">("checking");

  useEffect(() => {
    fetch("/api/health").then((r) => r.json()).then((data) => {
      setHealth(data.ffmpeg?.ffmpeg && data.ffmpeg?.ffprobe ? "ready" : "warning");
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
    if (!selectedTemplateId) {
      setTemplatePreview(null);
      setTemplatePreviewLoading(false);
      return;
    }
    let alive = true;
    setTemplatePreviewLoading(true);
    const timer = window.setTimeout(async () => {
      try {
        const response = await fetch("/api/resources/preview", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ resourceId: selectedTemplateId, title, subtitle })
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error ?? "Template preview failed");
        if (alive) setTemplatePreview(data);
      } catch (e) {
        if (alive) {
          setTemplatePreview(null);
          setError(e instanceof Error ? e.message : "Template preview failed");
        }
      } finally {
        if (alive) setTemplatePreviewLoading(false);
      }
    }, 350);
    return () => { alive = false; window.clearTimeout(timer); };
  }, [selectedTemplateId, title, subtitle]);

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
  const outputSize = useMemo(() => OUTPUT_SIZES[brief.aspectRatio] ?? [1920, 1080], [brief.aspectRatio]);
  const previewProps = useMemo<EditorVideoProps>(() => ({
    assetPath: asset?.path ?? "", durationSeconds: Math.max(1, trimEnd - trimStart), outputWidth: outputSize[0], outputHeight: outputSize[1], fps: 30,
    title, subtitle, styleId, audioPath: selectedAudioPath, fontFamily: FONT_CATALOG.find((font) => font.id === selectedFontId)?.family ?? "Inter",
    transitionId: selectedTransitionId, effectId: selectedEffectId, trimStartFrame: Math.floor(trimStart * 30), trimEndFrame: Math.floor(trimEnd * 30), captions: captionText.trim() ? [{ text: captionText.trim(), startFrame: 30, endFrame: Math.max(1, Math.floor((trimEnd - trimStart) * 30)) }] : []
  }), [asset, trimEnd, trimStart, outputSize, title, subtitle, styleId, selectedAudioPath, selectedFontId, selectedTransitionId, selectedEffectId, captionText]);
  type BriefTextKey = "projectTitle" | "platform" | "goal" | "audience" | "aspectRatio" | "language" | "tone" | "pacing";
  const updateBrief = (key: BriefTextKey, value: string) => setBrief((current) => ({ ...current, [key]: value }));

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
      setAsset(data.asset);
      setAnalysis(null);
      setTrimStart(0);
      setTrimEnd(Math.max(1, Math.floor(data.asset.durationSeconds ?? 30)));
      setBrief((current) => ({ ...current, targetDurationSeconds: Math.max(1, Math.floor(data.asset.durationSeconds ?? 30)) }));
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

  const createPlan = async () => {
    setSelectedTemplateId("");
    setError("");
    try {
      const response = await fetch("/api/plans", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ brief: { ...brief, targetDurationSeconds: Math.max(1, Math.floor(trimEnd - trimStart)), aspectRatio: brief.aspectRatio, tone: brief.tone, pacing: brief.pacing, goal: brief.goal }, assets: asset ? [asset] : [], analysis })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Could not create edit plan");
      setPlan(data.plan);
      if (!asset) setSelectedTemplateId(data.plan.recommendedTemplateId);
      setSelectedTransitionId(data.plan.recommendedTransitionId);
      setSelectedEffectId(data.plan.recommendedTextEffectId);
      setSelectedFontId(data.plan.recommendedFontId);
      if (data.plan.recommendedAudioId && asset) {
        const audioResponse = await fetch("/api/resources/apply", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ resourceId: data.plan.recommendedAudioId }) });
        const audioData = await audioResponse.json();
        if (audioResponse.ok && audioData.application?.kind === "audio") {
          setSelectedAudioId(data.plan.recommendedAudioId);
          setSelectedAudioPath(audioData.application.assetPath);
        }
      } else {
        setSelectedAudioId("");
        setSelectedAudioPath("");
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not create edit plan");
    }
  };

  const render = async () => {
    if (!asset && !selectedTemplateId) return;
    setError("");
    setJob(null);
    try {
      const response = await fetch("/api/render", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          assetId: asset?.id, title, subtitle, styleId, audioResourceId: selectedAudioId || undefined,
          fontResourceId: selectedFontId, transitionResourceId: selectedTransitionId, effectResourceId: selectedEffectId, templateResourceId: selectedTemplateId || undefined,
          aspectRatio: brief.aspectRatio, trimStartSeconds: trimStart, trimEndSeconds: trimEnd,
          captions: previewProps.captions, analysis,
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
        setSelectedTemplateId("");
        setSelectedAudioId(resource.id);
        setSelectedAudioPath(application.assetPath);
        setSelectedResourceInfo(`Audio asset ready: ${application.assetPath}`);
      } else if (application.kind === "font") {
        setSelectedTemplateId("");
        setSelectedFontId(resource.id);
        setSelectedResourceInfo(`Font applied: ${application.family} ${application.weight}`);
      } else if (application.kind === "transition") {
        setSelectedTemplateId("");
        setSelectedTransitionId(resource.id);
        setSelectedResourceInfo(`Transition applied: ${application.transitionId}`);
      } else if (application.kind === "component" && resource.category === "text-effect") {
        setSelectedEffectId(resource.id);
        setSelectedResourceInfo(`Text effect applied: ${application.componentName}`);
      } else if (application.kind === "template") {
        setSelectedTemplateId(resource.id);
        setSelectedAudioId("");
        setSelectedAudioPath("");
        setSelectedResourceInfo(`Standalone template selected: ${application.compositionId}. Source clip and editor audio are not composited into this template.`);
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
      <div className={`system-status ${health}`}><i />{health === "ready" ? "Media engine ready" : health === "warning" ? "FFmpeg unavailable" : "Checking engine"}</div>
    </header>

    <main className="workspace">
      <aside className="left-panel panel">
        <div className="panel-heading"><div><span className="eyebrow">01 / SOURCE</span><h2>Media</h2></div><span className="count-pill">{asset ? "1 file" : "0 files"}</span></div>
        <label className="upload-zone">
          <input type="file" accept="video/*" onChange={(e) => upload(e.target.files?.[0])} />
          <span className="upload-icon">↑</span>
          <strong>{uploading ? "Uploading…" : "Import media"}</strong>
          <small>MP4, MOV, WebM, MP3, WAV</small>
        </label>
        {asset && <div className="asset-card">
          <div className="asset-thumb">▶</div>
          <div className="asset-meta"><strong>{asset.id}</strong><small>{asset.durationSeconds?.toFixed(1) ?? "—"} sec · {asset.width ?? "?"}×{asset.height ?? "?"}</small></div>
          <button className="icon-button" onClick={() => setAsset(null)} title="Remove source">×</button>
        </div>}
        {asset && <button className="secondary-button full analyze-button" disabled={analyzing} onClick={analyzeSource}>{analyzing ? "Analyzing shots and silence…" : "Analyze source with FFmpeg"}</button>}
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
        <label className="field-label">Visual style<select value={styleId} onChange={(e) => setStyleId(e.target.value)}>{STYLE_LIBRARY.map((style) => <option key={style.id} value={style.id}>{style.name}</option>)}</select></label>
        {selectedStyle && <p className="style-description">{selectedStyle.description}</p>}
        <div className="field-grid">
          <label className="field-label">Tone<select value={brief.tone} onChange={(e) => updateBrief("tone", e.target.value)}><option value="cinematic">Cinematic</option><option value="energetic">Energetic</option><option value="calm">Calm</option><option value="emotional">Emotional</option><option value="premium">Premium</option><option value="playful">Playful</option><option value="documentary">Documentary</option><option value="minimal">Minimal</option></select></label>
          <label className="field-label">Pacing<select value={brief.pacing} onChange={(e) => updateBrief("pacing", e.target.value)}><option value="slow">Slow</option><option value="balanced">Balanced</option><option value="fast">Fast</option><option value="dynamic">Dynamic</option></select></label>
        </div>
        <button className="secondary-button full" onClick={createPlan}>Generate edit plan</button>
      </aside>

      <section className="center-panel">
        <div className="preview-header"><div><span className="eyebrow">LIVE COMPOSITION</span><h2>Editor preview</h2></div><span className="format-pill">{brief.aspectRatio}</span></div>
        <div className="preview-frame" style={{ aspectRatio: `${templatePreview?.width ?? outputSize[0]} / ${templatePreview?.height ?? outputSize[1]}` }}>
          {selectedTemplateId ? (
            templatePreviewLoading ? <div className="preview-placeholder">Rendering template preview…</div> :
            templatePreview ? <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 8 }}>
              <img src={templatePreview.url} alt={`Rendered preview of ${selectedTemplateId}`} style={{ maxWidth: "100%", maxHeight: "calc(100% - 28px)", objectFit: "contain" }} />
              <small>Actual rendered frame · export renders the full animation</small>
            </div> : <div className="preview-placeholder">Template preview failed. Check its render test in CI.</div>
          ) : <Player component={EditorVideo} inputProps={previewProps} durationInFrames={Math.max(30, Math.ceil(previewProps.durationSeconds * previewProps.fps))} fps={previewProps.fps} compositionWidth={previewProps.outputWidth} compositionHeight={previewProps.outputHeight} controls style={{ width: "100%", height: "100%" }} />}
        </div>
        <div className="title-controls">
          <label className="field-label">Main title<input value={title} onChange={(e) => setTitle(e.target.value)} /></label>
          <label className="field-label">Subtitle<input value={subtitle} onChange={(e) => setSubtitle(e.target.value)} /></label>
        </div>
        <label className="field-label">Caption overlay<input value={captionText} onChange={(e) => setCaptionText(e.target.value)} placeholder="Add one caption line for the clip…" /></label>
        <div className="timeline-panel">
          <div className="timeline-title"><div><span className="eyebrow">TIMELINE</span><strong>Non-destructive source range</strong></div><span className="count-pill">{Math.max(0, trimEnd - trimStart).toFixed(1)} sec</span></div>
          <div className="timeline-track"><div className="track-label">V1</div><div className="clip-block"><span>{asset ? asset.id : "No source clip"}</span><small>Video</small></div></div>
          <div className="timeline-track"><div className="track-label">A1</div><div className={`clip-block audio-clip ${selectedAudioId ? "" : "muted-clip"}`}><span>{selectedAudioId || "No audio resource selected"}</span><small>Audio</small></div></div>
          <div className="trim-controls">
            <label>In <input type="number" min="0" step="0.1" value={trimStart} onChange={(e) => setTrimStart(Math.min(trimEnd - 0.1, Math.max(0, Number(e.target.value))))} /></label>
            <label>Out <input type="number" min="0.1" step="0.1" value={trimEnd} onChange={(e) => setTrimEnd(Math.min(asset?.durationSeconds ?? Infinity, Math.max(trimStart + 0.1, Number(e.target.value))))} /></label>
          </div>
        </div>
        <div className="render-bar">
          <div>{job && <><strong>{job.status === "completed" ? "Render complete" : job.status === "failed" ? "Render failed" : "Rendering…"}</strong><div className="progress"><span style={{ width: `${Math.round(job.progress * 100)}%` }} /></div></>}</div>
          <button className="primary-button" disabled={(!asset && !selectedTemplateId) || uploading || (job?.status === "rendering" || job?.status === "queued")} onClick={render}>{job?.status === "rendering" ? "Rendering…" : selectedTemplateId ? "Render template composition" : "Render video"} <span>↗</span></button>
        </div>
        {job?.status === "completed" && job.url && <div className="render-result"><div className="result-heading"><strong>Rendered output</strong><a href={job.url} download>Download MP4 ↗</a></div><video controls src={job.url} /></div>}
        {job?.status === "failed" && <div className="error-banner">{job.error}</div>}
        {plan && <div className="plan-summary"><span className="eyebrow">AI EDIT PLAN</span><strong>Recommended template: {plan.recommendedTemplateId}</strong>{selectedTemplateId && <small>Selected composition: {selectedTemplateId}</small>}<small>{plan.steps.length} editing steps · {Object.values(plan.resources).flat().length} resources available</small><small>AI selected: {plan.recommendedTransitionId}, {plan.recommendedTextEffectId}, {plan.recommendedFontId}{plan.recommendedAudioId ? `, ${plan.recommendedAudioId}` : ""}</small></div>}
      </section>

      <aside className="right-panel panel">
        <div className="panel-heading"><div><span className="eyebrow">03 / RESOURCE LIBRARY</span><h2>Assets</h2></div><span className="count-pill">{librarySize}</span></div>
        <input className="search-input" placeholder="Search templates, fonts, sounds…" value={query} onChange={(e) => setQuery(e.target.value)} />
        <div className="category-tabs">{categories.map((c) => <button key={c} className={category === c ? "active" : ""} onClick={() => setCategory(c)}>{c === "all" ? "All" : c.replace("-", " ")}</button>)}</div>
        <div className="selection-note">{selectedResourceInfo ? <span>{selectedResourceInfo}</span> : selectedAudioId ? <span>Audio selected: <b>{selectedAudioId}</b></span> : "Choose a sound, font, effect or template to add it to the edit plan."}</div>
        <div className="resource-list">
          {resources.map((resource) => <article className="resource-item" key={resource.id}>
            <div className="resource-top"><span className="resource-category">{resource.category}</span><span className={`resource-status ${resource.status}`}>{resource.status}</span></div>
            <strong>{resource.name}</strong>
            <small>{resource.license}</small>
            <div className="resource-actions"><a href={resource.source} target="_blank" rel="noreferrer">Source ↗</a><button disabled={resource.status === "reference-only" || resource.status === "pending-verification"} onClick={() => useResource(resource)}>Use</button></div>
          </article>)}
          {!resources.length && <div className="empty-resources">No matching resources.</div>}
        </div>
      </aside>
    </main>
    {error && <div className="toast-error">{error}<button onClick={() => setError("")}>×</button></div>}
  </div>;
};
