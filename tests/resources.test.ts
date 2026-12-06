import { describe, expect, it } from "vitest";
import { findResources, RESOURCE_REGISTRY } from "../src/assets/registry.js";
import { FONT_CATALOG } from "../src/assets/fonts.js";
import { STYLE_LIBRARY } from "../src/styles/library.js";

describe("integrated resource library", () => {
  it("tracks actual bundled font faces and their licenses", () => {
    expect(FONT_CATALOG.length).toBe(5);
    expect(STYLE_LIBRARY.length).toBe(20);
    expect(RESOURCE_REGISTRY.length).toBe(101);
    expect(FONT_CATALOG.every((font) => font.status === "bundled" && font.license.length > 0)).toBe(true);
  });
  it("exposes the working Remotion transitions and typography effects to AI search", () => {
    expect(findResources("slide", "transition").length).toBe(1);
    expect(findResources("rendercomp-", "template").length).toBe(50);
    expect(findResources("kinetic", "text-effect").length).toBe(1);
    expect(findResources("wipe", "transition")[0]?.testComposition).toBe("TransitionDemo");
  });
  it("does not mislabel external catalogs as integrated resources", () => {
    const external = RESOURCE_REGISTRY.filter((resource) => resource.status === "reference-only");
    expect(external.length).toBeGreaterThanOrEqual(3);
    expect(external.every((resource) => !resource.testComposition)).toBe(true);
  });
});