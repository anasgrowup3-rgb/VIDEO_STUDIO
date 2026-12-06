import { describe, expect, it } from "vitest";
import { recommendAudioForEdit, recommendFontForEdit, recommendTextEffectForEdit, recommendTransitionForEdit, resolveResourcesForEdit, searchApplicableResources } from "../src/assets/ai-resolver.js";

const brief = {
  platform: "tiktok" as const, goal: "promotion" as const, tone: "energetic" as const,
  pacing: "dynamic" as const, captions: "karaoke" as const, music: "licensed-library" as const
};

describe("AI resource resolver", () => {
  it("returns usable fonts, transitions, text effects and generated audio", () => {
    const bundle = resolveResourcesForEdit(brief);
    expect(bundle.fonts.length).toBeGreaterThan(0);
    expect(bundle.templates.length).toBe(65);
    expect(bundle.transitions.length).toBe(20);
    expect(bundle.textEffects.length).toBe(7);
    expect(bundle.spatial.length).toBe(0);
    expect(resolveResourcesForEdit({ ...brief, platform: "youtube" }).spatial.length).toBe(2);
    expect(bundle.fonts.length).toBe(17);
    expect(bundle.audio.length).toBe(195);
    expect(bundle.templates.some((item) => item.id === "rendercomp-social-reel")).toBe(true);
    expect(bundle.transitions.some((item) => item.id === "remotion-fade")).toBe(true);
    expect(bundle.textEffects.some((item) => item.id === "caption-pop")).toBe(true);
    expect(bundle.audio.some((item) => item.id === "audio-whoosh")).toBe(true);
    expect(bundle.audio.filter((item) => item.status === "bundled")).toHaveLength(190);
    expect(bundle.audio.some((item) => item.id === "cc0-music-menu-loop")).toBe(true);
    expect(bundle.audio.some((item) => item.id === "kenney-jingle-8-bit-jingles-jingles-nes-0")).toBe(true);
  });
  it("selects concrete executable resources for an edit brief", () => {
    expect(recommendTransitionForEdit(brief).id).toBe("remotion-push-cut");
    expect(recommendTextEffectForEdit(brief).id).toBe("caption-pop");
    expect(recommendTextEffectForEdit({ ...brief, captions: "clean" }).id).toBe("local-kinetic-word-stack");
    expect(recommendFontForEdit(brief).id).toBe("space-grotesk-variable");
    expect(recommendFontForEdit({ ...brief, tone: "cinematic" }).id).toBe("playfair-display-variable");
    expect(recommendFontForEdit({ ...brief, tone: "premium" }).id).toBe("manrope-variable");
    expect(recommendAudioForEdit(brief)?.id).toBe("cc0-music-menu-loop");
    expect(recommendAudioForEdit({ ...brief, music: "none" })?.id).toBeUndefined();
  });
  it("does not offer unintegrated external assets as applicable resources", () => {
    expect(searchApplicableResources("polyhaven")).toHaveLength(0);
  });
});
