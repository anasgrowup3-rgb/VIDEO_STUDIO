import { describe, expect, it } from "vitest";
import { findResources, RESOURCE_REGISTRY } from "../src/assets/registry.js";
import { FONT_CATALOG } from "../src/assets/fonts.js";
import { STYLE_LIBRARY } from "../src/styles/library.js";
import { TRANSITION_LIBRARY } from "../src/library/transitions.js";
import { resolveResourceApplication } from "../src/assets/apply-resource.js";
import { recommendResourcesForEdit } from "../src/assets/ai-resolver.js";

describe("integrated resource library", () => {
  it("tracks bundled font faces and their license declarations", () => {
    expect(FONT_CATALOG.length).toBe(9);
    expect(STYLE_LIBRARY.length).toBe(26);
    expect(RESOURCE_REGISTRY.length).toBe(318);
    expect(findResources("framejam-", "style")).toHaveLength(6);
    expect(findResources("onda-", "motion-effect")).toHaveLength(2);
    expect(new Set(RESOURCE_REGISTRY.map((resource) => resource.id)).size).toBe(318);
    expect(FONT_CATALOG.every((font) => font.status === "bundled" && font.license.length > 0)).toBe(true);
  });
  it("exposes twenty executable Remotion transitions and fifty MIT templates to AI search", () => {
    expect(TRANSITION_LIBRARY).toHaveLength(20);
    expect(findResources("remotion-", "transition")).toHaveLength(20);
    expect(findResources("rendercomp-", "template")).toHaveLength(50);
    expect(findResources("kinetic", "text-effect").length).toBe(2);
    expect(findResources("wipe", "transition")[0]?.testComposition).toBe("Transition-remotion-wipe");
  });
  it("resolves every executable resource to a real application descriptor", () => {
    const executable = RESOURCE_REGISTRY.filter((resource) => resource.status !== "reference-only" && resource.status !== "pending-verification");
    expect(executable.length).toBeGreaterThan(250);
    for (const resource of executable) {
      expect(() => resolveResourceApplication(resource.id), resource.id).not.toThrow();
      const application = resolveResourceApplication(resource.id);
      if (resource.category === "template") expect(application).toMatchObject({ kind: "template", compositionId: resource.testComposition });
      if (resource.category === "audio") expect(application).toMatchObject({ kind: "audio" });
      if (resource.category === "style") expect(application).toMatchObject({ kind: "style", styleId: resource.id });
      if (resource.category === "motion-effect") expect(application).toMatchObject({ kind: "component" });
    }
  });
  it("recommends concrete, executable resources for a short-form brief", () => {
    const recommendation = recommendResourcesForEdit({ platform: "tiktok", goal: "promotion", tone: "energetic", pacing: "dynamic", captions: "karaoke", music: "licensed-library" });
    expect(recommendation).toEqual({ fontId: "space-grotesk-variable", transitionId: "remotion-zoom-in-out", textEffectId: "local-kinetic-word-stack", audioId: "cc0-music-battle-loop", templateId: "rendercomp-social-reel" });
    for (const id of [recommendation.fontId, recommendation.transitionId, recommendation.textEffectId, recommendation.audioId!, recommendation.templateId]) {
      expect(() => resolveResourceApplication(id), id).not.toThrow();
    }
  });
  it("does not mislabel external catalogs as integrated resources", () => {
    const external = RESOURCE_REGISTRY.filter((resource) => resource.status === "reference-only");
    expect(external.length).toBe(9);
    expect(external.every((resource) => !resource.testComposition)).toBe(true);
  });
});
