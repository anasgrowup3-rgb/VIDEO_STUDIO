import { describe, expect, it } from "vitest";
import { TRANSITION_LIBRARY, createTransitionPresentation } from "../src/library/transitions.js";

describe("Remotion transition library", () => {
  it("contains twenty real presentations", () => {
    expect(TRANSITION_LIBRARY.length).toBe(20);
  });
  it("creates every registered presentation without missing implementations", () => {
    for (const transition of TRANSITION_LIBRARY) {
      expect(createTransitionPresentation(transition.id)).toBeTruthy();
    }
  });
});
