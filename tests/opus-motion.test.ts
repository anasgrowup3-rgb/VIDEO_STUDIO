import { describe, expect, it } from "vitest";
import { getOpusMotionInfo, getOpusMotionStats, searchOpusMotions } from "../src/assets/opus-motion";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { existsSync, readFileSync } from "node:fs";

const require = createRequire(import.meta.url);
const opusRoot = dirname(require.resolve("opus-motion-library/package.json"));

describe("Opus Motion integration", () => {
  it("searches the pinned upstream catalog with its real suggester", async () => {
    const results = await searchOpusMotions("celebration confetti particle overlay", 8);
    expect(results.length).toBeGreaterThan(0);
    expect(results.some((result) => result.id === "confetti-burst")).toBe(true);
  });

  it("reads exact motion, style, transition and recipe counts from upstream catalogs", () => {
    const stats = getOpusMotionStats();
    expect(stats.motions).toBe(617);
    expect(stats.styles).toBe(148);
    expect(stats.transitions).toBe(97);
    expect(stats.recipes).toBe(33);
    expect(stats.total).toBe(stats.motions + stats.styles + stats.transitions + stats.recipes);
  });

  it("restores the upstream demo spec omitted by the package files allowlist", () => {
    const demoPath = join(opusRoot, "specs", "demo.json");
    expect(existsSync(demoPath)).toBe(true);
    const demo = JSON.parse(readFileSync(demoPath, "utf8"));
    expect(demo.scenes.length).toBeGreaterThan(0);
  });

  it("loads the upstream props and transparent overlay contract", async () => {
    const info = await getOpusMotionInfo("confetti-burst");
    expect(info.id).toBe("confetti-burst");
    expect(info.overlayProps).toBeDefined();
  });
});
