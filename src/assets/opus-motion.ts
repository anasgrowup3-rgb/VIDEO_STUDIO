import { execFile } from "node:child_process";
import { availableParallelism } from "node:os";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import { promisify } from "node:util";
import { mkdir } from "node:fs/promises";
import { readFileSync, readdirSync } from "node:fs";

const require = createRequire(import.meta.url);
const packageJson = require.resolve("opus-motion-library/package.json");
const libraryRoot = dirname(packageJson);
const cliPath = join(libraryRoot, "cli", "mgl.mjs");
const execFileAsync = promisify(execFile);

export type OpusMotionSuggestion = {
  kind: "motion" | "recipe";
  id: string;
  score: number;
  why: string[];
  roles?: string[];
  overlay?: boolean;
  overlayProps?: Record<string, unknown>;
  loopable?: boolean;
  weight?: "light" | "medium" | "heavy";
  props?: Record<string, unknown>;
  format?: string;
  title?: string;
};

export type OpusMotionStats = { motions: number; styles: number; transitions: number; recipes: number; total: number };

export type OpusMotionInfo = {
  id: string;
  title: string;
  category: string;
  description: string;
  overlay?: boolean;
  overlayProps?: Record<string, unknown>;
  loopable?: boolean;
  props?: Record<string, { default?: unknown }>;
};

function validateMotionId(id: string): void {
  if (!/^[a-z0-9][a-z0-9-]{0,100}$/.test(id)) {
    throw new Error("Invalid Opus Motion id.");
  }
}

async function runCli(args: string[], timeout = 30_000): Promise<string> {
  const { stdout } = await execFileAsync(process.execPath, [cliPath, ...args], {
    cwd: libraryRoot,
    timeout,
    maxBuffer: 8 * 1024 * 1024,
    windowsHide: true
  });
  return stdout.trim();
}

/** Searches the pinned, MIT-licensed Opus Motion catalog with its own relevance suggester. */
export async function searchOpusMotions(query: string, limit = 12): Promise<OpusMotionSuggestion[]> {
  const normalized = query.trim();
  if (normalized.length < 2 || normalized.length > 500) throw new Error("Search query must contain 2–500 characters.");
  const safeLimit = Number.isFinite(limit) ? Math.max(1, Math.min(20, Math.floor(limit))) : 12;
  const output = await runCli(["suggest", normalized, "--json", "--motions", "--limit", String(safeLimit)]);
  const parsed: unknown = JSON.parse(output);
  if (!Array.isArray(parsed)) throw new Error("Opus Motion suggester returned an unexpected response.");
  return parsed as OpusMotionSuggestion[];
}

/** Reads the upstream component's actual props and overlay capability before applying it. */
export async function getOpusMotionInfo(id: string): Promise<OpusMotionInfo> {
  validateMotionId(id);
  const output = await runCli(["info", id]);
  const parsed: unknown = JSON.parse(output);
  if (!parsed || typeof parsed !== "object" || !("id" in parsed)) {
    throw new Error("Opus Motion info returned an unexpected response.");
  }
  return parsed as OpusMotionInfo;
}

export async function renderOpusMotion(input: {
  id: string;
  props: Record<string, unknown>;
  format: "landscape" | "square" | "portrait";
  fps: number;
  frames: number;
  style?: string;
  alpha: boolean;
  outputPath: string;
}): Promise<void> {
  validateMotionId(input.id);
  const info = await getOpusMotionInfo(input.id);
  if (input.alpha && !info.overlayProps) {
    throw new Error(`Motion "${input.id}" is not marked as overlay-capable; render it as a full-frame scene instead.`);
  }
  if (!Number.isInteger(input.fps) || input.fps < 1 || input.fps > 60) throw new Error("FPS must be between 1 and 60.");
  if (!Number.isInteger(input.frames) || input.frames < 1 || input.frames > 1800) throw new Error("Motion duration must be between 1 and 1800 frames.");
  const outputPath = resolve(input.outputPath);
  await mkdir(dirname(outputPath), { recursive: true });
  const args = [
    "export", input.id,
    "--as", input.alpha ? "webm-alpha" : "mp4",
    "--props", JSON.stringify(input.props),
    "--format", input.format,
    "--fps", String(input.fps),
    "--frames", String(input.frames),
    "--concurrency", String(Math.max(1, Math.min(4, availableParallelism()))),
    "--out", outputPath
  ];
  if (input.style) args.push("--style", input.style);
  await runCli(args, 300_000);
}

export const OPUS_MOTION_SOURCE = {
  repository: "https://github.com/GovinduSasanka/opus-motion-library",
  commit: "7bde15aa904671fb0a1a06c2d88e7012dbab2069",
  license: "MIT"
} as const;

/** Reads the pinned package's actual machine-readable catalog counts. */
export function getOpusMotionStats(): OpusMotionStats {
  const countJson = (path: string): number => {
    const value: unknown = JSON.parse(readFileSync(join(libraryRoot, path), "utf8"));
    return Array.isArray(value) ? value.length : value && typeof value === "object" ? Object.keys(value).length : 0;
  };
  const motions = countJson("catalog.json");
  const styles = countJson("styles.json");
  const transitions = countJson("transitions.json");
  const recipes = readdirSync(join(libraryRoot, "recipes")).filter((file) => file.endsWith(".json")).length;
  return { motions, styles, transitions, recipes, total: motions + styles + transitions + recipes };
}
