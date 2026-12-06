import { spawn } from "node:child_process";
import { access, readFile, mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

export type TranscriptSegment = { startSeconds: number; endSeconds: number; text: string };
export type WhisperAvailability = { available: boolean; executable: string; modelPath: string; reason?: string };

function parseTimestamp(value: unknown): number | undefined {
  if (typeof value === "number" && Number.isFinite(value)) return value / 1000;
  if (typeof value !== "string") return undefined;
  const match = value.match(/^(?:(\d+):)?(\d{2}):(\d{2})[,.](\d{1,3})$/);
  if (!match) return undefined;
  return Number(match[1] ?? 0) * 3600 + Number(match[2]) * 60 + Number(match[3]) + Number(match[4].padEnd(3, "0")) / 1000;
}

/** Parse whisper.cpp JSON output. Offset values are milliseconds; timestamps are a fallback. */
export function parseWhisperJson(input: unknown): TranscriptSegment[] {
  if (!input || typeof input !== "object") throw new Error("Whisper returned invalid JSON.");
  const root = input as Record<string, unknown>;
  const raw = Array.isArray(root.transcription) ? root.transcription : Array.isArray(root.segments) ? root.segments : [];
  if (!raw.length) return [];
  const segments: TranscriptSegment[] = [];
  for (const entry of raw.slice(0, 10_000)) {
    if (!entry || typeof entry !== "object") continue;
    const item = entry as Record<string, unknown>;
    const offsets = item.offsets && typeof item.offsets === "object" ? item.offsets as Record<string, unknown> : {};
    const timestamps = item.timestamps && typeof item.timestamps === "object" ? item.timestamps as Record<string, unknown> : {};
    const startSeconds = typeof offsets.from === "number" ? offsets.from / 1000 : parseTimestamp(timestamps.from);
    const endSeconds = typeof offsets.to === "number" ? offsets.to / 1000 : parseTimestamp(timestamps.to);
    const text = typeof item.text === "string" ? item.text.trim() : "";
    if (startSeconds === undefined || endSeconds === undefined || !Number.isFinite(startSeconds) || !Number.isFinite(endSeconds) || endSeconds <= startSeconds || !text) continue;
    segments.push({ startSeconds, endSeconds, text });
  }
  return segments.sort((a, b) => a.startSeconds - b.startSeconds);
}

function run(command: string, args: string[], timeoutMs: number): Promise<void> {
  return new Promise((resolvePromise, reject) => {
    const child = spawn(command, args, { stdio: ["ignore", "ignore", "pipe"], windowsHide: true });
    let stderr = "";
    const timer = setTimeout(() => { child.kill("SIGTERM"); reject(new Error("Whisper transcription timed out.")); }, timeoutMs);
    child.stderr.setEncoding("utf8").on("data", (chunk: string) => { stderr += chunk; if (stderr.length > 12_000) stderr = stderr.slice(-12_000); });
    child.on("error", (error) => { clearTimeout(timer); reject(new Error(`Unable to start ${command}: ${error.message}`)); });
    child.on("close", (code) => { clearTimeout(timer); code === 0 ? resolvePromise() : reject(new Error(`Transcription engine exited ${code}: ${stderr.slice(-3000)}`)); });
  });
}

export async function checkWhisperAvailability(): Promise<WhisperAvailability> {
  const executable = process.env.WHISPER_CPP_PATH?.trim() || "whisper-cli";
  const modelPath = process.env.WHISPER_MODEL_PATH?.trim() || "";
  if (!modelPath) return { available: false, executable, modelPath, reason: "Set WHISPER_MODEL_PATH to a local Whisper model file." };
  try { await access(resolve(modelPath)); } catch { return { available: false, executable, modelPath, reason: "The configured Whisper model file does not exist or is unreadable." }; }
  try {
    await new Promise<void>((resolvePromise, reject) => {
      const child = spawn(executable, ["--help"], { stdio: "ignore", windowsHide: true });
      child.once("error", reject);
      child.once("close", () => resolvePromise());
    });
    return { available: true, executable, modelPath };
  } catch {
    return { available: false, executable, modelPath, reason: "whisper-cli was not found. Install whisper.cpp and set WHISPER_CPP_PATH if needed." };
  }
}

export async function transcribeMedia(sourcePath: string, language = "auto"): Promise<{ engine: "whisper.cpp"; language: string; segments: TranscriptSegment[] }> {
  if (!/^[a-z]{2,3}(?:-[A-Za-z0-9-]+)?$|^auto$/i.test(language)) throw new Error("Invalid transcription language.");
  const availability = await checkWhisperAvailability();
  if (!availability.available) throw new Error(availability.reason ?? "Local Whisper is unavailable.");
  const directory = await mkdtemp(join(tmpdir(), "video-studio-whisper-"));
  const audioPath = join(directory, "source.wav");
  const outputPrefix = join(directory, "transcript");
  try {
    await run("ffmpeg", ["-hide_banner", "-y", "-i", sourcePath, "-vn", "-ac", "1", "-ar", "16000", "-c:a", "pcm_s16le", audioPath], 10 * 60 * 1000);
    await run(availability.executable, ["-m", resolve(availability.modelPath), "-f", audioPath, "-oj", "-of", outputPrefix, "-l", language], 30 * 60 * 1000);
    const json = JSON.parse(await readFile(`${outputPrefix}.json`, "utf8")) as unknown;
    const segments = parseWhisperJson(json);
    if (!segments.length) throw new Error("Whisper completed but returned no speech segments.");
    return { engine: "whisper.cpp", language, segments };
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
}
