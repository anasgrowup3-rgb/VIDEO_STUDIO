import { describe, expect, it } from "vitest";
import { resolveResourceApplication } from "../src/assets/apply-resource.js";

describe("executable resource application", () => {
  it("returns real transition presentation factories", () => {
    expect(resolveResourceApplication("remotion-fade").kind).toBe("transition");
    expect(resolveResourceApplication("remotion-slide").kind).toBe("transition");
  });
  it("returns imported Remotion components and real audio asset paths", () => {
    expect(resolveResourceApplication("kinetic-title").kind).toBe("component");
    expect(resolveResourceApplication("r3f-3d-scene").kind).toBe("component");
    const music = resolveResourceApplication("cc0-music-menu-loop");
    expect(music).toEqual({ kind: "audio", assetPath: "assets/music/cc0/menu-loop.ogg" });
    expect(resolveResourceApplication("cc0-whoosh-fs-264777-swoosh").kind).toBe("audio");
  });
  it("resolves imported template composition IDs and rejects reference-only entries", () => {
    expect(resolveResourceApplication("rendercomp-social-reel")).toEqual({ kind: "template", compositionId: "social-reel" });
    expect(() => resolveResourceApplication("polyhaven-cc0-library")).toThrow(/not integrated/);
  });
});
