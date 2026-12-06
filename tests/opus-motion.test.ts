import { describe, expect, it } from "vitest";
import { getOpusMotionInfo, getOpusMotionStats, searchOpusMotions } from "../src/assets/opus-motion";

describe("Opus Motion integration", () => {
  it("searches the pinned upstream catalog with its real suggester", async () => {
    const results = await searchOpusMotions("celebration confetti particle overlay", 8);
    expect(results.length).toBeGreaterThan(0);
    expect(results.some((result) => result.id === "confetti-burst")).toBe(true);
  });

  it("reads exact motion, style, transition and recipe counts from upstream catalogs", () => {
    const stats = getOpusMotionStats();
    expect(stats.motions).toBeGreaterThan(500);
    expect(stats.styles).toBeGreaterThan(100);
    expect(stats.transitions).toBeGreaterThan(50);
    expect(stats.recipes).toBeGreaterThan(20);
    expect(stats.total).toBe(stats.motions + stats.styles + stats.transitions + stats.recipes);
  });

  it("loads the upstream props and transparent overlay contract", async () => {
    const info = await getOpusMotionInfo("confetti-burst");
    expect(info.id).toBe("confetti-burst");
    expect(info.overlayProps).toBeDefined();
  });
});
