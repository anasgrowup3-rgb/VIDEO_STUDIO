import { describe, expect, it } from "vitest";
import { getHookRecipe, HOOK_RECIPES } from "../src/styles/hooks";

describe("hook and storytelling recipe library", () => {
  it("contains unique, actionable recipes across opening, retention and ending patterns", () => {
    const ids = HOOK_RECIPES.map((recipe) => recipe.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(HOOK_RECIPES.length).toBeGreaterThanOrEqual(10);
    for (const recipe of HOOK_RECIPES) {
      expect(recipe.opening.trim().length).toBeGreaterThan(12);
      expect(recipe.visualDirection.trim().length).toBeGreaterThan(12);
      expect(recipe.retentionBeat.trim().length).toBeGreaterThan(12);
      expect(recipe.ending.trim().length).toBeGreaterThan(12);
      expect(recipe.suitableFor.length).toBeGreaterThan(0);
    }
  });

  it("covers question, curiosity, contrast, visual, action, story and ending hooks", () => {
    const categories = new Set(HOOK_RECIPES.map((recipe) => recipe.category));
    for (const category of ["question", "curiosity", "contrast", "visual", "action", "story", "ending"]) {
      expect(categories.has(category as never)).toBe(true);
    }
  });

  it("resolves recipes by stable id and returns undefined for unknown ids", () => {
    expect(getHookRecipe("hook-open-loop")?.name).toBe("Open loop");
    expect(getHookRecipe("missing-hook")).toBeUndefined();
  });
});
