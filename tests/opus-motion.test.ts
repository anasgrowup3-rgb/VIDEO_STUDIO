import { describe, expect, it } from "vitest";
import { getOpusMotionInfo, searchOpusMotions } from "../src/assets/opus-motion";

describe("Opus Motion integration", () => {
  it("searches the pinned upstream catalog with its real suggester", async () => {
    const results = await searchOpusMotions("celebration confetti particle overlay", 8);
    expect(results.length).toBeGreaterThan(0);
    expect(results.some((result) => result.id === "confetti-burst")).toBe(true);
  });

  it("loads the upstream props and transparent overlay contract", async () => {
    const info = await getOpusMotionInfo("confetti-burst");
    expect(info.id).toBe("confetti-burst");
    expect(info.overlayProps).toBeDefined();
  });
});
