import { describe, expect, it } from "vitest";
import { createTimeline, deleteTimelineClip, duplicateTimelineClip, moveTimelineClip, splitTimelineClip, timelineDurationFrames, trimTimelineClip, type Timeline } from "../src/timeline/model";

const fixture = (): Timeline => ({
  version: 1, fps: 30,
  tracks: [
    { id: "V1", kind: "video", name: "Video 1", muted: false, locked: false, clips: [
      { id: "clip-1", assetId: "source.mp4", kind: "video", startFrame: 0, durationFrames: 300, sourceStartFrame: 30, volume: 1, playbackRate: 1, opacity: 1 }
    ] },
    { id: "A1", kind: "audio", name: "Audio 1", muted: false, locked: false, clips: [] }
  ]
});

describe("multi-track timeline model", () => {
  it("creates an empty versioned video and audio timeline", () => {
    expect(createTimeline(25).tracks.map((track) => track.kind)).toEqual(["video", "audio"]);
    expect(createTimeline(25).fps).toBe(25);
  });
  it("splits a clip without changing source continuity", () => {
    const result = splitTimelineClip(fixture(), "clip-1", 120);
    const clips = result.tracks[0]!.clips;
    expect(clips).toHaveLength(2);
    expect(clips[0]!.durationFrames).toBe(120);
    expect(clips[1]!.startFrame).toBe(120);
    expect(clips[1]!.sourceStartFrame).toBe(150);
    expect(timelineDurationFrames(result)).toBe(300);
  });
  it("moves and trims a clip while keeping source offsets aligned", () => {
    const moved = moveTimelineClip(fixture(), "clip-1", 60);
    const trimmed = trimTimelineClip(moved, "clip-1", { startFrame: 90, durationFrames: 100 });
    expect(trimmed.tracks[0]!.clips[0]).toMatchObject({ startFrame: 90, sourceStartFrame: 60, durationFrames: 100 });
  });
  it("duplicates and deletes clips", () => {
    const duplicated = duplicateTimelineClip(fixture(), "clip-1", 300);
    expect(duplicated.tracks[0]!.clips).toHaveLength(2);
    expect(duplicated.tracks[0]!.clips[1]!.startFrame).toBe(300);
    expect(deleteTimelineClip(duplicated, "clip-1").tracks[0]!.clips).toHaveLength(1);
  });
  it("rejects invalid split positions and unknown clip IDs", () => {
    expect(() => splitTimelineClip(fixture(), "clip-1", 0)).toThrow();
    expect(() => moveTimelineClip(fixture(), "missing", 10)).toThrow();
  });
});

describe("timeline undo and redo history", () => {
  it("undoes and redoes immutable edits in order", async () => {
    const { TimelineHistory } = await import("../src/timeline/model");
    const initial = fixture();
    const history = new TimelineHistory(initial);
    const edited = duplicateTimelineClip(initial, "clip-1", 300);
    expect(history.commit(edited)).toBe(true);
    expect(history.value.tracks[0]!.clips).toHaveLength(2);
    expect(history.canUndo).toBe(true);
    expect(history.canRedo).toBe(false);
    expect(history.undo()).toEqual(initial);
    expect(history.canRedo).toBe(true);
    expect(history.redo()).toEqual(edited);
  });

  it("clears redo after a new edit and respects the history limit", async () => {
    const { TimelineHistory } = await import("../src/timeline/model");
    const initial = fixture();
    const history = new TimelineHistory(initial, 1);
    const first = moveTimelineClip(initial, "clip-1", 30);
    const second = moveTimelineClip(first, "clip-1", 60);
    history.commit(first);
    history.undo();
    history.commit(second);
    expect(history.canRedo).toBe(false);
    history.commit(moveTimelineClip(second, "clip-1", 90));
    expect(history.undo()?.tracks[0]!.clips[0]!.startFrame).toBe(60);
    expect(history.undo()).toBeNull();
  });
});
