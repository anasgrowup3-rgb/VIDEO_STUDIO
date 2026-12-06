import { describe, expect, it } from "vitest";
import { createShowcaseBeats, isPublicAddress, parseWebsiteResearch, type ShowcaseResearch } from "../src/showcase/research";

const project: ShowcaseResearch = {
  sourceType: "github",
  sourceUrl: "https://github.com/example/launchpad",
  projectName: "Launchpad",
  tagline: "A better way to ship projects.",
  description: "Launchpad helps small teams plan and launch their products.",
  features: ["Shared roadmaps", "Fast feedback", "Clear project analytics"],
  language: "TypeScript",
  topics: ["productivity", "teams"],
  homepage: "https://launchpad.example",
  license: "MIT",
  stars: 120,
  researchNotes: ["Repository metadata", "README feature bullets"]
};

describe("Project Showcase story draft", () => {
  it("creates four beats whose duration exactly matches the requested runtime", () => {
    for (const duration of [15, 20, 24, 25, 30, 45]) {
      const beats = createShowcaseBeats(project, duration);
      expect(beats).toHaveLength(4);
      expect(beats.reduce((sum, beat) => sum + beat.durationSeconds, 0)).toBe(duration);
    }
  });
  it("uses researched project details rather than generic filler", () => {
    const beats = createShowcaseBeats(project, 24);
    expect(beats[0]?.narration).toContain("Launchpad");
    expect(beats[2]?.narration).toContain("Shared roadmaps");
    expect(beats[3]?.onScreenText).toContain("launchpad.example");
  });
  it("clamps runtime to the supported range", () => {
    expect(createShowcaseBeats(project, 5).reduce((sum, beat) => sum + beat.durationSeconds, 0)).toBe(15);
    expect(createShowcaseBeats(project, 90).reduce((sum, beat) => sum + beat.durationSeconds, 0)).toBe(45);
  });
});

describe("Project Showcase source research", () => {
  it("extracts public website metadata and feature headings", () => {
    const result = parseWebsiteResearch("https://product.example/", `<html><head><title>Product Home</title><meta property="og:title" content="Product One"><meta name="description" content="A product for teams."><meta property="og:image" content="https://product.example/cover.png"></head><body><h1>Plan work clearly</h1><li>Share progress with teammates</li></body></html>`);
    expect(result.projectName).toBe("Product One");
    expect(result.description).toBe("A product for teams.");
    expect(result.features).toContain("Share progress with teammates");
    expect(result.ogImageUrl).toBe("https://product.example/cover.png");
  });
  it("blocks private and reserved network addresses", () => {
    expect(isPublicAddress("127.0.0.1")).toBe(false);
    expect(isPublicAddress("10.0.0.4")).toBe(false);
    expect(isPublicAddress("192.168.1.10")).toBe(false);
    expect(isPublicAddress("8.8.8.8")).toBe(true);
    expect(isPublicAddress("fd00::1")).toBe(false);
    expect(isPublicAddress("::ffff:192.168.1.1")).toBe(false);
  });
});
