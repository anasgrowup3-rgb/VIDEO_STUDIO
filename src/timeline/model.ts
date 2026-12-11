import { z } from "zod";

export const TimelineClipSchema = z.object({
  id: z.string().min(1).max(120),
  assetId: z.string().min(1).max(255),
  kind: z.enum(["video", "audio"]),
  startFrame: z.number().int().min(0).max(10_000_000),
  durationFrames: z.number().int().positive().max(10_000_000),
  sourceStartFrame: z.number().int().min(0).max(10_000_000).default(0),
  volume: z.number().min(0).max(2).default(1),
  playbackRate: z.number().min(0.25).max(4).default(1),
  opacity: z.number().min(0).max(1).default(1)
}).strict();

export const TimelineTrackSchema = z.object({
  id: z.string().min(1).max(80),
  kind: z.enum(["video", "audio", "subtitle"]),
  name: z.string().min(1).max(80),
  muted: z.boolean().default(false),
  locked: z.boolean().default(false),
  clips: z.array(TimelineClipSchema).max(500)
}).strict().superRefine((track, context) => {
  for (const clip of track.clips) {
    if (track.kind === "subtitle") context.addIssue({ code: "custom", message: "Subtitle tracks use caption cues, not media clips." });
    if (track.kind !== clip.kind) context.addIssue({ code: "custom", message: `Clip ${clip.id} kind does not match track ${track.id}.` });
  }
});

export const TimelineSchema = z.object({
  version: z.literal(1),
  fps: z.number().int().min(1).max(60),
  tracks: z.array(TimelineTrackSchema).min(1).max(32)
}).strict().superRefine((timeline, context) => {
  const trackIds = new Set<string>();
  const clipIds = new Set<string>();
  for (const track of timeline.tracks) {
    if (trackIds.has(track.id)) context.addIssue({ code: "custom", message: `Duplicate track id: ${track.id}` });
    trackIds.add(track.id);
    for (const clip of track.clips) {
      if (clipIds.has(clip.id)) context.addIssue({ code: "custom", message: `Duplicate clip id: ${clip.id}` });
      clipIds.add(clip.id);
    }
  }
});

export type TimelineClip = z.infer<typeof TimelineClipSchema>;
export type TimelineTrack = z.infer<typeof TimelineTrackSchema>;
export type Timeline = z.infer<typeof TimelineSchema>;

/** Bounded immutable history for timeline edits. */
export class TimelineHistory {
  private past: Timeline[] = [];
  private future: Timeline[] = [];
  private current: Timeline;

  constructor(initial: Timeline, private readonly limit = 100) {
    if (!Number.isInteger(limit) || limit < 1) throw new Error("Timeline history limit must be a positive integer.");
    this.current = TimelineSchema.parse(initial);
  }

  get value(): Timeline { return this.current; }
  get canUndo(): boolean { return this.past.length > 0; }
  get canRedo(): boolean { return this.future.length > 0; }

  commit(next: Timeline): boolean {
    const parsed = TimelineSchema.parse(next);
    if (parsed === this.current) return false;
    this.past.push(this.current);
    if (this.past.length > this.limit) this.past.shift();
    this.current = parsed;
    this.future = [];
    return true;
  }

  undo(): Timeline | null {
    const previous = this.past.pop();
    if (!previous) return null;
    this.future.push(this.current);
    this.current = previous;
    return this.current;
  }

  redo(): Timeline | null {
    const next = this.future.pop();
    if (!next) return null;
    this.past.push(this.current);
    if (this.past.length > this.limit) this.past.shift();
    this.current = next;
    return this.current;
  }
}

export function createTimeline(fps = 30): Timeline {
  return TimelineSchema.parse({ version: 1, fps, tracks: [
    { id: "V1", kind: "video", name: "Video 1", muted: false, locked: false, clips: [] },
    { id: "A1", kind: "audio", name: "Audio 1", muted: false, locked: false, clips: [] }
  ] });
}

export function timelineDurationFrames(timeline: Timeline): number {
  const parsed = TimelineSchema.parse(timeline);
  return parsed.tracks.reduce((max, track) => Math.max(max, ...track.clips.map((clip) => clip.startFrame + clip.durationFrames)), 1);
}

export function splitTimelineClip(timeline: Timeline, clipId: string, atFrame: number): Timeline {
  const parsed = TimelineSchema.parse(timeline);
  let found = false;
  const tracks = parsed.tracks.map((track) => ({ ...track, clips: track.clips.flatMap((clip) => {
    if (clip.id !== clipId) return [clip];
    found = true;
    const localFrame = atFrame - clip.startFrame;
    if (!Number.isInteger(atFrame) || localFrame <= 0 || localFrame >= clip.durationFrames) throw new Error("Split point must be inside the clip.");
    return [
      { ...clip, id: `${clip.id}-a`, durationFrames: localFrame },
      { ...clip, id: `${clip.id}-b`, startFrame: atFrame, sourceStartFrame: clip.sourceStartFrame + Math.round(localFrame * clip.playbackRate), durationFrames: clip.durationFrames - localFrame }
    ];
  }) }));
  if (!found) throw new Error(`Timeline clip not found: ${clipId}`);
  return TimelineSchema.parse({ ...parsed, tracks });
}

export function moveTimelineClip(timeline: Timeline, clipId: string, startFrame: number): Timeline {
  if (!Number.isInteger(startFrame) || startFrame < 0) throw new Error("Clip start frame must be a non-negative integer.");
  const parsed = TimelineSchema.parse(timeline);
  let found = false;
  const tracks = parsed.tracks.map((track) => ({ ...track, clips: track.clips.map((clip) => {
    if (clip.id !== clipId) return clip;
    found = true;
    return { ...clip, startFrame };
  }) }));
  if (!found) throw new Error(`Timeline clip not found: ${clipId}`);
  return TimelineSchema.parse({ ...parsed, tracks });
}

export function trimTimelineClip(timeline: Timeline, clipId: string, input: { startFrame?: number; durationFrames?: number }): Timeline {
  const parsed = TimelineSchema.parse(timeline);
  let found = false;
  const tracks = parsed.tracks.map((track) => ({ ...track, clips: track.clips.map((clip) => {
    if (clip.id !== clipId) return clip;
    found = true;
    const startFrame = input.startFrame ?? clip.startFrame;
    const durationFrames = input.durationFrames ?? clip.durationFrames;
    if (!Number.isInteger(startFrame) || startFrame < 0 || !Number.isInteger(durationFrames) || durationFrames < 1) throw new Error("Invalid clip trim range.");
    const delta = startFrame - clip.startFrame;
    const sourceStartFrame = clip.sourceStartFrame + Math.round(delta * clip.playbackRate);
    if (sourceStartFrame < 0) throw new Error("Trim cannot move before the source media start.");
    return { ...clip, startFrame, sourceStartFrame, durationFrames };
  }) }));
  if (!found) throw new Error(`Timeline clip not found: ${clipId}`);
  return TimelineSchema.parse({ ...parsed, tracks });
}

export function deleteTimelineClip(timeline: Timeline, clipId: string): Timeline {
  const parsed = TimelineSchema.parse(timeline);
  let found = false;
  const tracks = parsed.tracks.map((track) => ({ ...track, clips: track.clips.filter((clip) => {
    if (clip.id !== clipId) return true;
    found = true;
    return false;
  }) }));
  if (!found) throw new Error(`Timeline clip not found: ${clipId}`);
  return TimelineSchema.parse({ ...parsed, tracks });
}

export function duplicateTimelineClip(timeline: Timeline, clipId: string, offsetFrames: number): Timeline {
  if (!Number.isInteger(offsetFrames)) throw new Error("Duplicate offset must be an integer.");
  const parsed = TimelineSchema.parse(timeline);
  let found = false;
  const tracks = parsed.tracks.map((track) => ({ ...track, clips: track.clips.flatMap((clip) => {
    if (clip.id !== clipId) return [clip];
    found = true;
    const startFrame = Math.max(0, clip.startFrame + offsetFrames);
    let copyId = `${clip.id}-copy-${startFrame}`;
    let suffix = 2;
    while (parsed.tracks.some((item) => item.clips.some((candidate) => candidate.id === copyId))) copyId = `${clip.id}-copy-${startFrame}-${suffix++}`;
    return [clip, { ...clip, id: copyId, startFrame }];
  }) }));
  if (!found) throw new Error(`Timeline clip not found: ${clipId}`);
  return TimelineSchema.parse({ ...parsed, tracks });
}
