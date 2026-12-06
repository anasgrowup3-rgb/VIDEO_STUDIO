import { describe, expect, it } from "vitest";
import { findResources } from "../src/assets/registry.js";

describe("AI resource discovery", () => {
  it("filters resource candidates by type and search terms", () => {
    expect(findResources("Roboto", "font").map((r) => r.id)).toEqual(["roboto-mono-regular", "roboto-mono-bold"]);
    expect(findResources("fade", "transition")).toHaveLength(1);
    expect(findResources("polyhaven", "3d")[0]?.status).toBe("reference-only");
  });
});
