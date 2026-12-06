import { describe, expect, it } from "vitest";
import { findResources } from "../src/assets/registry.js";

describe("AI resource discovery", () => {
  it("filters resource candidates by type and search terms", () => {
    expect(findResources("Roboto", "font").map((r) => r.id)).toEqual(["roboto-mono-regular", "roboto-mono-bold", "roboto-variable"]);
    expect(findResources("fade", "transition")).toHaveLength(1);
    expect(findResources("cross zoom", "transition").map((r) => r.id)).toEqual(["remotion-cross-zoom"]);
    expect(findResources("polyhaven", "3d")[0]?.status).toBe("reference-only");
    expect(findResources("noir quote", "style").map((resource) => resource.id)).toEqual(["framejam-noir-quote"]);
    expect(findResources("camera shake", "motion-effect").map((resource) => resource.id)).toEqual(["onda-camera-shake"]);
  });
});