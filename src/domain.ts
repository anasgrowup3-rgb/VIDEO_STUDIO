import { z } from "zod";

export const PlatformSchema = z.enum(["youtube", "youtube-shorts", "tiktok", "instagram-reels", "instagram", "web", "custom"]);
export const EditingGoalSchema = z.enum(["storytelling", "retention", "education", "promotion", "documentary", "recap", "music-video", "portfolio"]);
export const ToneSchema = z.enum(["cinematic", "energetic", "calm", "emotional", "premium", "playful", "documentary", "minimal"]);

export const EditInterviewSchema = z.object({
  projectTitle: z.string().trim().min(1),
  platform: PlatformSchema,
  goal: EditingGoalSchema,
  audience: z.string().trim().min(1),
  targetDurationSeconds: z.number().int().positive().max(3600),
  aspectRatio: z.enum(["9:16", "16:9", "1:1", "4:5"]),
  tone: ToneSchema,
  pacing: z.enum(["slow", "balanced", "fast", "dynamic"]),
  captions: z.enum(["none", "clean", "karaoke", "burned-in"]),
  music: z.enum(["none", "user-provided", "licensed-library"]),
  language: z.string().trim().min(2),
  mustKeep: z.array(z.string()).default([]),
  mustAvoid: z.array(z.string()).default([]),
  references: z.array(z.string()).default([])
});

export type EditInterview = z.infer<typeof EditInterviewSchema>;

export type MediaAsset = {
  id: string;
  path: string;
  kind: "video" | "audio" | "image";
  durationSeconds?: number;
  width?: number;
  height?: number;
  fps?: number;
  hasAudio?: boolean;
};

export type EditBrief = EditInterview & {
  styleId: string;
  outputWidth: number;
  outputHeight: number;
  fps: number;
};

export type MediaAnalysis = {
  sceneChanges: Array<{ timeSeconds: number; score?: number }>;
  silences: Array<{ startSeconds: number; endSeconds: number }>;
  analyzedAt: string;
  engine: "FFmpeg";
};

export type EditPlan = {
  id: string;
  brief: EditBrief;
  assets: MediaAsset[];
  analysis?: MediaAnalysis;
  steps: Array<{ id: string; action: string; rationale: string; status: "planned" | "done" | "blocked" }>;
  createdAt: string;
  recommendedTemplateId: string;
  recommendedTransitionId: string;
  recommendedTextEffectId: string;
  recommendedFontId: string;
  recommendedAudioId: string | null;
  resources: { fonts: string[]; templates: string[]; transitions: string[]; textEffects: string[]; audio: string[]; spatial: string[] };
};