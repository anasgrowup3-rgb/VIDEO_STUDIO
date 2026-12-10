import { describe, expect, it } from "vitest";
import { getCaptionLayout } from "../src/remotion/effects/text-layout";

const layouts: Array<[number, number, string]> = [
  [1080, 1920, "Длинная русская подпись не должна выходить за левый или правый край кадра"],
  [1920, 1080, "A long English subtitle should wrap inside the horizontal safe area"],
  [1080, 1080, "Квадратный формат также должен сохранять безопасные поля"],
  [1080, 1920, "СверхдлинноеСловоБезПробеловИлиПереносовДляПроверки"]
];

describe("caption safe layout", () => {
  it.each(layouts)("keeps captions inside safe bounds at %ix%i", (width, height, caption) => {
    const layout = getCaptionLayout(caption, width, height);
    expect(Number.parseInt(layout.maxWidth, 10)).toBeLessThanOrEqual(width * 0.84);
    expect(layout.bottom).toBeGreaterThanOrEqual(height * 0.15);
    expect(layout.fontSize).toBeGreaterThanOrEqual(20);
    expect(layout.maxHeight).toBe(`${Math.floor(height * 0.22)}px`);
  });

  it("rejects invalid output dimensions", () => {
    expect(() => getCaptionLayout("test", 0, 1080)).toThrow();
    expect(() => getCaptionLayout("test", 1080, Number.NaN)).toThrow();
  });
});
