import { mkdir, writeFile } from "node:fs/promises";
import { spawnSync } from "node:child_process";

const run = (bin, args, maxBuffer = 80 * 1024 * 1024) => {
  const r = spawnSync(bin, args, { encoding: "utf8", maxBuffer });
  if (r.status !== 0) throw new Error(bin + " failed:\n" + (r.stderr || r.stdout || "unknown error"));
  return (r.stdout || "") + (r.stderr || "");
};
const output = "output";
await mkdir(output, { recursive: true });
await mkdir(output + "/frames", { recursive: true });
run("node", ["scripts/generate-appm-world-audio.mjs"]);
run("npx", ["remotion", "render", "src/index.ts", "AppMWorldPromo22", output + "/appm_22s_silent.mp4", "--codec=h264", "--crf=18", "--pixel-format=yuv420p", "--concurrency=2", "--gl=swangle"], 120 * 1024 * 1024);
run("ffmpeg", ["-hide_banner", "-y", "-i", output + "/appm_22s_silent.mp4", "-i", output + "/appm-22s-music.wav", "-map", "0:v:0", "-map", "1:a:0", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-af", "loudnorm=I=-14:TP=-1.2:LRA=9", "-t", "22", "-movflags", "+faststart", output + "/appm_22s.mp4"]);
run("ffmpeg", ["-hide_banner", "-y", "-i", output + "/appm_22s.mp4", "-vf", "select='eq(n,590)'", "-frames:v", "1", output + "/cover.png"]);
const selected = "select='eq(n,0)+eq(n,44)+eq(n,88)+eq(n,132)+eq(n,176)+eq(n,220)+eq(n,264)+eq(n,308)+eq(n,352)+eq(n,396)+eq(n,440)+eq(n,484)+eq(n,528)+eq(n,572)+eq(n,616)+eq(n,659)+eq(n,90)+eq(n,210)+eq(n,330)+eq(n,450)+eq(n,540)+eq(n,600)+eq(n,630)+eq(n,300)+eq(n,420)'";
run("ffmpeg", ["-hide_banner", "-y", "-i", output + "/appm_22s.mp4", "-vf", selected, "-vsync", "0", output + "/frames/frame-%02d.png"]);
run("ffmpeg", ["-hide_banner", "-y", "-pattern_type", "glob", "-i", output + "/frames/frame-*.png", "-vf", "scale=216:384,tile=5x5", "-frames:v", "1", output + "/contact-sheet.png"]);
run("npx", ["remotion", "still", "src/index.ts", "AppMWorldPromo22", output + "/parallax-base.png", "--frame=300", "--gl=swangle", "--props={\"cameraOffset\":0}"], 120 * 1024 * 1024);
run("npx", ["remotion", "still", "src/index.ts", "AppMWorldPromo22", output + "/parallax-shifted.png", "--frame=300", "--gl=swangle", "--props={\"cameraOffset\":0.12}"], 120 * 1024 * 1024);
run("ffmpeg", ["-hide_banner", "-y", "-i", output + "/parallax-base.png", "-i", output + "/parallax-shifted.png", "-filter_complex", "hstack=inputs=2", output + "/parallax-proof.png"]);

const probe = JSON.parse(run("ffprobe", ["-v", "error", "-show_entries", "stream=codec_name,codec_type,width,height,r_frame_rate,nb_frames,pix_fmt,sample_rate,channels", "-show_entries", "format=duration,size", "-of", "json", output + "/appm_22s.mp4"]));
const video = probe.streams.find((s) => s.codec_type === "video");
const audio = probe.streams.find((s) => s.codec_type === "audio");
const duration = Number(probe.format.duration), size = Number(probe.format.size);
if (video?.codec_name !== "h264" || video.width !== 1080 || video.height !== 1920 || video.r_frame_rate !== "30/1" || Number(video.nb_frames) !== 660 || audio?.codec_name !== "aac" || Math.abs(duration - 22) > 0.04) throw new Error("ffprobe acceptance failed: " + JSON.stringify({ video, audio, duration }));
run("ffmpeg", ["-v", "error", "-i", output + "/appm_22s.mp4", "-f", "null", "-"]);
const black = run("ffmpeg", ["-hide_banner", "-i", output + "/appm_22s.mp4", "-vf", "blackdetect=d=0.01:pix_th=0.02", "-an", "-f", "null", "-"]);
if (black.includes("black_start")) throw new Error("Black frames detected: " + black);

const raw = spawnSync("ffmpeg", ["-v", "error", "-i", output + "/appm_22s.mp4", "-vf", "scale=54:96:flags=area,format=gray", "-f", "rawvideo", "-pix_fmt", "gray", "pipe:1"], { maxBuffer: 16 * 1024 * 1024 });
if (raw.status !== 0) throw new Error("Could not extract QA luma frames: " + raw.stderr);
const bytes = 54 * 96, frameCount = Math.floor(raw.stdout.length / bytes), diffs = [], stdevs = [];
for (let f = 0; f < frameCount; f++) {
  const start = f * bytes;
  let sum = 0, sumSq = 0;
  for (let i = 0; i < bytes; i++) { const v = raw.stdout[start + i]; sum += v; sumSq += v * v; }
  const mean = sum / bytes;
  stdevs.push(Math.sqrt(Math.max(0, sumSq / bytes - mean * mean)));
  if (f > 0) {
    let delta = 0, prev = start - bytes;
    for (let i = 0; i < bytes; i++) delta += Math.abs(raw.stdout[start + i] - raw.stdout[prev + i]);
    diffs.push(delta / bytes);
  }
}
const meanDiff = diffs.reduce((a, b) => a + b, 0) / Math.max(1, diffs.length);
const maxDiff = Math.max(...diffs);
const spikes = diffs.map((v, i) => ({ frame: i + 1, diff: Number(v.toFixed(2)) })).filter((v) => v.diff > Math.max(18, meanDiff * 3)).sort((a, b) => b.diff - a.diff).slice(0, 12);
const keyFrames = [0, 44, 88, 132, 176, 220, 264, 308, 352, 396, 440, 484, 528, 572, 616, 659, 90, 210, 330, 450, 540, 600, 630, 300, 420];
const keyStdev = keyFrames.map((f) => ({ frame: f, stdev: Number((stdevs[f] || 0).toFixed(2)) }));
if (frameCount !== 660) throw new Error("Expected 660 decoded frames, got " + frameCount);
if (keyStdev.some((v) => v.stdev < 18)) throw new Error("Flat/low-variation frame detected: " + JSON.stringify(keyStdev.filter((v) => v.stdev < 18)));
if (spikes.length && spikes[0].diff > 42) throw new Error("Possible hard cut / excessive frame-difference spike: " + JSON.stringify(spikes));

const loudness = run("ffmpeg", ["-hide_banner", "-i", output + "/appm_22s.mp4", "-af", "loudnorm=I=-14:TP=-1:print_format=json", "-f", "null", "-"]);
const loudMatch = loudness.match(/\{\s*"input_i"[\s\S]*?\}/);
const loud = loudMatch ? JSON.parse(loudMatch[0]) : {};
const focal = 1920 / (2 * Math.tan((52 * Math.PI / 180) / 2));
const parallax = [3.2, 5.8, 9.5, 15.0].map((depth) => ({ depth, projectedShiftPx: Number((0.12 * focal / depth).toFixed(1)) }));
const report = [
  "# APP M — 22s world promo QA", "",
  "## Output",
  "- Video: appm_22s.mp4",
  "- Cover: cover.png",
  "- Contact sheet: contact-sheet.png (25 frames: 16 evenly spaced + 9 key moments)",
  "- Parallax proof: parallax-proof.png (cameraOffset 0 vs 0.12 at frame 300)",
  "- Format: " + video.width + "x" + video.height + ", " + video.r_frame_rate + ", " + duration.toFixed(3) + "s, " + video.codec_name + " + " + audio.codec_name + ", " + (size / 1048576).toFixed(2) + " MiB", "",
  "## Numeric checks",
  "- Decoded frames: " + frameCount + "/660",
  "- Mean adjacent-frame luma difference (54x96 grayscale): " + meanDiff.toFixed(2) + "/255",
  "- Maximum adjacent-frame difference: " + maxDiff.toFixed(2) + "/255",
  "- Potential spikes > max(18, 3x mean): " + (spikes.length ? JSON.stringify(spikes) : "none"),
  "- Key-frame luma standard deviation (threshold 18/255): " + keyStdev.map((v) => v.frame + "f=" + v.stdev).join(", "),
  "- Black frames: none (blackdetect pix_th=0.02)",
  "- Integrated loudness first-pass input: " + (loud.input_i || "unavailable") + " LUFS; true peak: " + (loud.input_tp || "unavailable") + " dBTP", "",
  "## Parallax projection",
  "- Rendered the same frame twice; second render shifts the camera by 0.12 world units.",
  "- Expected horizontal parallax at representative layer depths: " + parallax.map((v) => v.depth + "u → " + v.projectedShiftPx + "px").join("; "),
  "- These are camera-projection estimates; side-by-side proof is included for visual confirmation.", "",
  "## World construction",
  "- One continuous Catmull-Rom camera spline; no scene cuts or separate slide backgrounds.",
  "- Volumetric gradient/noise sky shader, 260 seeded particles, luminous torus/icosahedron forms, soft multi-point lighting.",
  "- Four depth bands: near hero (~3.2u), app props (~5.8u), typography/forms (~9.5u), distant particles/sky (~15u+).",
  "- Distant text uses a blur shader; foreground mascot and glass tiles remain sharp. Emissive materials plus UnrealBloomPass provide glow/bloom.",
  "- Mascot uses a frame-seekable GSAP timeline for split, squash and stretch; visual state is driven by Remotion frame.",
  "- App screens are not fabricated. The three apps are represented by glass icon tiles and their real names only.", "",
  "## Content and privacy",
  "- Channel facts: AI, neural networks, apps and experiments; slogan: “Открой больше возможностей!”.",
  "- Three real Mini Apps: NEURO DUO, “Влияние”, Who Knows Me.",
  "- CHANNEL_HANDLE = @app_1m (existing value found in the repository).",
  "- assets/reference.mp4 was not present in the branch; reference-specific frame analysis could not be completed.",
  "- assets/source.mp4 was not present; no personal Telegram notification or status bar footage was used.",
  "- No Mini App screenshots were present; only neutral glass icon tiles were used.", "",
  "## Voice and music",
  "- Voice-over: not generated; ELEVENLABS_API_KEY was not available/configured. No API key was requested in chat.",
  "- Narration script for a later voice pass:",
  "  “Хватит просто читать про технологии. NEURO DUO — общение и испытания с друзьями. «Влияние» — проверь, как ты влияешь на других. Who Knows Me — десять вопросов о себе. APP M — ИИ, нейросети, приложения и эксперименты. Мы не просто рассказываем — мы создаём. Открой больше возможностей!”",
  "- Music: original procedural ambient/electronic synth at 112 BPM; no third-party track.",
  "- Word-by-word subtitles are timed to the script, not to a voice recording.", "",
  "## Remaining limitations",
  "- Reference video breakdown remains pending until assets/reference.mp4 is added.",
  "- Exact subtitle-to-voice synchronization is unverified because this render has no voice-over.",
  "- Manual visual review is still required for text clipping and perceived depth/bokeh; numeric checks cannot prove those artistic properties."
].join("\n");
await writeFile(output + "/report.md", report);
await writeFile(output + "/ffprobe.json", JSON.stringify(probe, null, 2));
await writeFile(output + "/qa-metrics.json", JSON.stringify({ frameCount, meanDiff, maxDiff, spikes, keyStdev, loud, parallax }, null, 2));
console.log(report);
