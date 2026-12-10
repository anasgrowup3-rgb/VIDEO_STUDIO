import { describe, expect, it } from "vitest";
import { createTimeline } from "../src/timeline/model";
import { createScenePlan, createScriptFromPrompt, scenePlanToTimeline, updatePlannedScene } from "../src/production/scene-plan";
import { getStyle } from "../src/styles/library";

const russianScript = "Ты не ленивый. Ты просто привык откладывать свою жизнь. Каждый раз ты ждёшь идеального момента, потому что боишься ошибиться. Но время не останавливается, пока ты готовишься. Начни с одного маленького шага сегодня, даже если он кажется незначительным.";

describe("One-prompt 3D Explainer workflow", () => {
  it("turns the requested Russian productivity prompt into a useful editable script without claiming LLM use", () => {
    const draft = createScriptFromPrompt("Explain what a productivity application does, who needs it, and where viewers can find more useful applications in our Telegram channel APP M.");
    expect(draft.provider).toBe("rules-based");
    expect(draft.providerLabel).toContain("not an LLM");
    expect(draft.script).toContain("APP M");
    expect(draft.script).toContain("Кому оно нужно?");
    const plan = createScenePlan({ script: draft.script, targetDurationSeconds: 24, styleId: "3d-explainer", hookId: "hook-open-loop", fps: 30 });
    expect(plan.scenes.length).toBeGreaterThanOrEqual(4);
    expect(plan.scenes.every((scene) => Boolean(scene.cameraDirection))).toBe(true);
    expect(plan.scenes.reduce((sum, scene) => sum + scene.durationFrames, 0)).toBe(720);
  });

  it("exposes a reusable 3D Explainer production profile", () => {
    const style = getStyle("3d-explainer");
    expect(style?.production?.sceneRenderer).toBe("three-d-explainer");
    expect(style?.production?.character).toContain("Reusable");
    expect(style?.production?.environment).toContain("desk");
  });

  it("rejects an empty or too-short prompt", () => {
    expect(() => createScriptFromPrompt("  ")).toThrow();
    expect(() => createScriptFromPrompt("Short")).toThrow();
  });
});

describe("Russian script to Scene Plan", () => {
  it("creates meaningful scenes with exact target duration and an existing hook recipe", () => {
    const plan = createScenePlan({ script: russianScript, targetDurationSeconds: 24, styleId: "cinematic-documentary", hookId: "hook-story-moment", fps: 30 });
    expect(plan.provider).toBe("rules-based");
    expect(plan.providerLabel).toContain("not an LLM");
    expect(plan.scenes.length).toBeGreaterThanOrEqual(4);
    expect(plan.scenes.length).toBeLessThanOrEqual(8);
    expect(plan.scenes[0]?.purpose).toBe("hook");
    expect(plan.scenes[0]?.hook).toBeTruthy();
    expect(plan.scenes.map((scene) => scene.purpose)).toContain("problem");
    expect(plan.scenes.map((scene) => scene.purpose)).toContain("turning-point");
    expect(plan.scenes.reduce((sum, scene) => sum + scene.durationFrames, 0)).toBe(24 * 30);
    expect(plan.scenes.every((scene) => scene.narration.length > 0 && scene.visualDirection.length > 20)).toBe(true);
  });

  it("validates empty and overlong scripts", () => {
    expect(() => createScenePlan({ script: "   ", targetDurationSeconds: 20, styleId: "cinematic-documentary", fps: 30 })).toThrow("Введите сценарий");
    expect(() => createScenePlan({ script: "я".repeat(12_001), targetDurationSeconds: 20, styleId: "cinematic-documentary", fps: 30 })).toThrow();
  });

  it("supports edits while preserving the requested total duration", () => {
    const plan = createScenePlan({ script: russianScript, targetDurationSeconds: 24, styleId: "cinematic-documentary", fps: 30 });
    const updated = updatePlannedScene(plan, "scene-1", { onScreenText: "Не откладывай жизнь", narration: "Ты не ленивый." });
    expect(updated.scenes[0]?.onScreenText).toBe("Не откладывай жизнь");
    expect(updated.scenes.reduce((sum, scene) => sum + scene.durationFrames, 0)).toBe(720);
    const resized = updatePlannedScene(updated, "scene-1", { durationSeconds: 6.5 });
    expect(resized.scenes[0]?.durationSeconds).toBe(6.5);
    expect(resized.scenes.reduce((sum, scene) => sum + scene.durationFrames, 0)).toBe(720);
  });

  it("maps scenes to the existing video track and preserves independent audio clips", () => {
    const plan = createScenePlan({ script: russianScript, targetDurationSeconds: 24, styleId: "cinematic-documentary", fps: 30 });
    const timeline = createTimeline(30);
    timeline.tracks[1]!.clips.push({ id: "music-1", assetId: "music.wav", kind: "audio", startFrame: 0, durationFrames: 720, sourceStartFrame: 0, volume: 0.4, playbackRate: 1, opacity: 1 });
    timeline.tracks.push({ id: "V2", kind: "video", name: "Overlay video", muted: false, locked: false, clips: [{ id: "overlay-clip", assetId: "overlay.mp4", kind: "video", startFrame: 10, durationFrames: 90, sourceStartFrame: 5, volume: 1, playbackRate: 1, opacity: 0.8 }] });
    const mapped = scenePlanToTimeline(plan, timeline, { id: "source.mp4", kind: "video", durationSeconds: 30, fps: 30 });
    expect(mapped.tracks[0]!.clips).toHaveLength(plan.scenes.length);
    expect(mapped.tracks[1]!.clips).toEqual(timeline.tracks[1]!.clips);
    expect(mapped.tracks[2]!.clips).toEqual(timeline.tracks[2]!.clips);
    expect(mapped.tracks[0]!.clips.reduce((sum, clip) => sum + clip.durationFrames, 0)).toBe(720);
    expect(mapped.tracks[0]!.clips.every((clip) => clip.assetId === "source.mp4")).toBe(true);
  });

  it("rejects missing or too-short source assets instead of bypassing assetId", () => {
    const plan = createScenePlan({ script: russianScript, targetDurationSeconds: 24, styleId: "cinematic-documentary", fps: 30 });
    expect(() => scenePlanToTimeline(plan, createTimeline(30), { id: "../secret.mp4", kind: "video", durationSeconds: 30 })).toThrow("Недопустимый assetId");
    expect(() => scenePlanToTimeline(plan, createTimeline(30), { id: "short.mp4", kind: "video", durationSeconds: 8 })).toThrow("короче Scene Plan");
  });
});
