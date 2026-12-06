import { describe, expect, it } from "vitest";
import { parseWhisperJson } from "../src/media/transcribe";

describe("whisper.cpp transcript parsing", () => {
  it("parses millisecond offsets and sorts timestamped segments", () => {
    expect(parseWhisperJson({ transcription: [
      { offsets: { from: 1200, to: 2400 }, text: " second " },
      { offsets: { from: 0, to: 900 }, text: "First" }
    ] })).toEqual([
      { startSeconds: 0, endSeconds: 0.9, text: "First" },
      { startSeconds: 1.2, endSeconds: 2.4, text: "second" }
    ]);
  });
  it("parses timestamp strings when offsets are absent", () => {
    expect(parseWhisperJson({ segments: [
      { timestamps: { from: "00:00:01,250", to: "00:00:02,500" }, text: "Hello" }
    ] })).toEqual([{ startSeconds: 1.25, endSeconds: 2.5, text: "Hello" }]);
  });
  it("ignores empty, malformed and zero-duration entries", () => {
    expect(parseWhisperJson({ transcription: [
      { offsets: { from: 0, to: 0 }, text: "bad" },
      { offsets: { from: 0, to: 10 }, text: " " },
      { offsets: { from: "0", to: 100 }, text: "invalid" }
    ] })).toEqual([]);
  });
  it("rejects malformed root values", () => {
    expect(() => parseWhisperJson(null)).toThrow();
  });
});
