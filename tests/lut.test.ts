import { describe, expect, it } from "vitest";
import { isLutPresetId, LUT_PRESETS } from "../src/media/lut";

describe("bundled color grading LUTs", () => {
  it("exposes only the three bundled, selectable LUT identifiers", () => {
    expect(Object.keys(LUT_PRESETS).sort()).toEqual(["cinematic-neutral", "teal-orange", "warm-film"]);
    expect(isLutPresetId("cinematic-neutral")).toBe(true);
    expect(isLutPresetId("warm-film")).toBe(true);
    expect(isLutPresetId("teal-orange")).toBe(true);
    expect(isLutPresetId("../../etc/passwd")).toBe(false);
  });

  it("resolves every preset to a project-owned cube file", () => {
    for (const path of Object.values(LUT_PRESETS)) {
      expect(path).toContain("/public/luts/");
      expect(path.endsWith(".cube")).toBe(true);
    }
  });
});
