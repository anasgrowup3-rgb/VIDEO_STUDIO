import { describe, expect, it } from "vitest";
import { createEditBrief } from "../src/interview.js";
import { createEditPlan } from "../src/planning.js";

const brief = createEditBrief({
  projectTitle: "Source analysis test", platform: "youtube", goal: "documentary", audience: "viewers",
  targetDurationSeconds: 30, aspectRatio: "16:9", tone: "documentary", pacing: "balanced",
  captions: "clean", music: "none", language: "en", mustKeep: [], mustAvoid: [], references: []
});

describe("FFmpeg analysis integration in edit planning", () => {
  it("marks media inspection complete and carries real shot/silence metadata", () => {
    const analysis = {
      sceneChanges: [{ timeSeconds: 4.2 }, { timeSeconds: 11.8 }],
      silences: [{ startSeconds: 8, endSeconds: 9.1 }],
      analyzedAt: "2026-12-06T00:00:00.000Z",
      engine: "FFmpeg" as const
    };
    const plan = createEditPlan(brief, [], analysis);
    expect(plan.analysis).toEqual(analysis);
    expect(plan.steps.find((step) => step.id === "inspect-media")?.status).toBe("done");
    expect(plan.steps.find((step) => step.id === "select-story")?.rationale).toContain("3 detected shots");
  });
});
