import { describe, expect, it } from "vitest";
import { findResources, RESOURCE_REGISTRY } from "../src/assets/registry.js";
import { FONT_CATALOG } from "../src/assets/fonts.js";
import { STYLE_LIBRARY } from "../src/styles/library.js";
import { TRANSITION_LIBRARY } from "../src/library/transitions.js";

describe("integrated resource library", () => {
  it("tracks bundled font faces and their license declarations", () => {
    expect(FONT_CATALOG.length).toBe(17);
    expect(new Set(FONT_CATALOG.map((font) => font.family)).size).toBe(14);
    expect(STYLE_LIBRARY.length).toBe(20);
    expect(RESOURCE_REGISTRY.length).toBe(313);
    expect(RESOURCE_REGISTRY.filter((resource) => resource.status !== "reference-only" && resource.status !== "pending-verification").length).toBe(306);
    expect(FONT_CATALOG.every((font) => font.status === "bundled" && font.license.length > 0)).toBe(true);
  });
  it("exposes twenty executable Remotion transitions and fifty MIT templates to AI search", () => {
    expect(TRANSITION_LIBRARY).toHaveLength(20);
    expect(findResources("remotion-", "transition")).toHaveLength(20);
    expect(findResources("rendercomp-", "template")).toHaveLength(50);
    expect(findResources("kinetic", "text-effect").length).toBe(2);
    expect(findResources("wipe", "transition")[0]?.testComposition).toBe("Transition-remotion-wipe");
  });
  it("does not mislabel external catalogs as integrated resources", () => {
    const external = RESOURCE_REGISTRY.filter((resource) => resource.status === "reference-only");
    expect(external.length).toBeGreaterThanOrEqual(3);
    expect(external.every((resource) => !resource.testComposition)).toBe(true);
  });
});