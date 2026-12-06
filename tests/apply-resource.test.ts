import { describe, expect, it } from "vitest";
import { resolveResourceApplication } from "../src/assets/apply-resource.js";
import { TRANSITION_LIBRARY } from "../src/library/transitions.js";
import { TRANSITION_LIBRARY } from "../src/library/transitions.js";

describe("executable resource application", () => {
  it("resolves every official Remotion transition presentation", () => {
    expect(TRANSITION_LIBRARY).toHaveLength(20);
    for (const transition of TRANSITION_LIBRARY) {
      const result = resolveResourceApplication(`remotion-${transition.id}`);
      expect(result.kind).toBe("transition");
      if (result.kind === "transition") expect(result.presentation).toBeDefined();
    }
  });
  it("returns imported Remotion components and real audio asset paths", () => {
    expect(resolveResourceApplication("kinetic-title").kind).toBe("component");
    expect(resolveResourceApplication("r3f-3d-scene").kind).toBe("component");
    expect(resolveResourceApplication("local-glitch-text").kind).toBe("component");
    expect(resolveResourceApplication("local-kinetic-word-stack").kind).toBe("component");
    expect(resolveResourceApplication("local-lower-third-glass-card").kind).toBe("component");
    expect(resolveResourceApplication("curvable-cascading-text").kind).toBe("component");
    expect(resolveResourceApplication("curvable-typewriter").kind).toBe("component");
    expect(resolveResourceApplication("curvable-paste-pill").kind).toBe("component");
    const music = resolveResourceApplication("cc0-music-menu-loop");
    expect(music).toEqual({ kind: "audio", assetPath: "assets/music/cc0/menu-loop.ogg" });
    expect(resolveResourceApplication("cc0-whoosh-fs-264777-swoosh").kind).toBe("audio");
  });
  it("resolves imported template composition IDs and rejects reference-only entries", () => {
    expect(resolveResourceApplication("rendercomp-social-reel")).toEqual({ kind: "template", compositionId: "social-reel" });
    expect(() => resolveResourceApplication("polyhaven-cc0-library")).toThrow(/not integrated/);
    expect(() => resolveResourceApplication("curvable-prompt-input")).toThrow(/not integrated/);
  });
});