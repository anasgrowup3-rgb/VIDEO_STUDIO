import { describe, expect, it } from "vitest";
import { resolveResourcesForEdit, searchApplicableResources } from "../src/assets/ai-resolver.js";

const brief = {
  platform: "tiktok" as const, goal: "promotion" as const, tone: "energetic" as const,
  pacing: "dynamic" as const, captions: "karaoke" as const
};

describe("AI resource resolver", () => {
  it("returns usable fonts, transitions, text effects and generated audio", () => {
    const bundle = resolveResourcesForEdit(brief);
    expect(bundle.fonts.length).toBe(9);
    expect(bundle.textEffects.length).toBe(14);
    expect(bundle.templates.length).toBe(58);
    expect(bundle.templates.some((item) => item.id === "rendercomp-social-reel")).toBe(true);
    expect(bundle.transitions.some((item) => item.id === "remotion-fade")).toBe(true);
    expect(bundle.textEffects.some((item) => item.id === "caption-pop")).toBe(true);
    expect(bundle.audio.some((item) => item.id === "audio-whoosh")).toBe(true);
    expect(bundle.audio.filter((item) => item.status === "bundled")).toHaveLength(190);
    expect(bundle.audio.some((item) => item.id === "cc0-music-menu-loop")).toBe(true);
    expect(bundle.audio.some((item) => item.id === "kenney-jingle-8-bit-jingles-jingles-nes-0")).toBe(true);
  });
  it("does not offer unintegrated external assets as applicable resources", () => {
    expect(searchApplicableResources("polyhaven")).toHaveLength(0);
  });
});
