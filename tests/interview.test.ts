import { describe, expect, it } from "vitest";
import { createEditBrief } from "../src/interview.js";
import { createEditPlan } from "../src/planning.js";

const answers = {
  projectTitle: "Launch film", platform: "youtube-shorts", goal: "promotion", audience: "new customers",
  targetDurationSeconds: 45, aspectRatio: "9:16", tone: "energetic", pacing: "dynamic",
  captions: "karaoke", music: "licensed-library", language: "en", mustKeep: ["product reveal"],
  mustAvoid: ["unlicensed logos"], references: []
} as const;

describe("interview and edit planning", () => {
  it("validates answers and resolves a vertical delivery brief", () => {
    const brief = createEditBrief(answers);
    expect(brief.outputWidth).toBe(1080);
    expect(brief.outputHeight).toBe(1920);
    expect(brief.styleId).toBe("creator-fast-cut");
  });

  it("creates a deterministic workflow plan without modifying source assets", () => {
    const brief = createEditBrief(answers);
    const asset = { id: "asset-1", path: "/media/source.mp4", kind: "video" as const, durationSeconds: 90 };
    const plan = createEditPlan(brief, [asset]);
    expect(plan.steps.map((step) => step.id)).toContain("quality-check");
    expect(plan.steps.map((step) => step.id)).toContain("select-resources");
    expect(plan.resources.fonts).toContain("inter-regular");
    expect(plan.resources.templates).toContain("rendercomp-social-reel");
    expect(plan.recommendedTemplateId).toBe("rendercomp-social-reel");
    expect(plan.recommendedTransitionId).toBe("remotion-push-cut");
    expect(plan.recommendedTextEffectId).toBe("caption-pop");
    expect(plan.recommendedFontId).toBe("space-grotesk-variable");
    expect(plan.recommendedAudioId).toBe("cc0-music-menu-loop");
    expect(plan.resources.audio).toContain("audio-whoosh");
    expect(plan.assets[0]).toEqual(asset);
    expect(plan.steps.every((step) => step.status === "planned")).toBe(true);
  });

  it("rejects invalid interview answers", () => {
    expect(() => createEditBrief({ ...answers, targetDurationSeconds: -1 })).toThrow();
  });
});