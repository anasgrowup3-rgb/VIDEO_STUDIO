import type { Tone } from "./types.js";

export type StyleRecipe = {
  id: string;
  name: string;
  description: string;
  tone: Tone;
  pacing: "slow" | "balanced" | "fast" | "dynamic";
  shotDurationRange: [number, number];
  transition: "cut" | "dissolve" | "match-cut" | "motivated";
  color: { contrast: number; saturation: number; temperature: number; description: string };
  typography: { title: string; captions: string; placement: "top" | "center" | "bottom" };
  sound: { dialoguePriority: "high" | "normal"; musicLevel: "low" | "medium" | "high"; notes: string };
  suitableFor: string[];
  rightsNote: string;
};

export const STYLE_LIBRARY: StyleRecipe[] = [
  { id: "cinematic-documentary", name: "Cinematic Documentary", description: "Observational storytelling with deliberate images and natural texture.", tone: "cinematic", pacing: "slow", shotDurationRange: [3, 7], transition: "motivated", color: { contrast: 1.08, saturation: 0.92, temperature: -2, description: "Soft highlight roll-off, restrained saturation." }, typography: { title: "Editorial serif", captions: "Clean sans-serif", placement: "bottom" }, sound: { dialoguePriority: "high", musicLevel: "low", notes: "Keep natural ambience; duck music under speech." }, suitableFor: ["documentary", "interviews", "profiles"], rightsNote: "Use only user-owned or properly licensed media and fonts." },
  { id: "creator-fast-cut", name: "Creator Fast Cut", description: "High-clarity short-form edit with strong hooks and purposeful visual changes.", tone: "energetic", pacing: "dynamic", shotDurationRange: [0.7, 2.5], transition: "cut", color: { contrast: 1.12, saturation: 1.08, temperature: 0, description: "Crisp contrast with natural skin tones." }, typography: { title: "Bold geometric sans", captions: "High-legibility bold sans", placement: "center" }, sound: { dialoguePriority: "high", musicLevel: "medium", notes: "Prioritize intelligibility; avoid cuts that damage sentence meaning." }, suitableFor: ["tiktok", "youtube-shorts", "instagram-reels"], rightsNote: "No unlicensed music, logos, or third-party footage." },
  { id: "premium-product", name: "Premium Product Film", description: "Controlled movement, clean detail shots, and restrained premium typography.", tone: "premium", pacing: "balanced", shotDurationRange: [2, 5], transition: "dissolve", color: { contrast: 1.06, saturation: 0.96, temperature: 1, description: "Neutral whites, rich but realistic shadows." }, typography: { title: "Modern display sans", captions: "Neutral sans-serif", placement: "bottom" }, sound: { dialoguePriority: "normal", musicLevel: "medium", notes: "Use licensed music and subtle designed sound only." }, suitableFor: ["promotion", "product", "portfolio"], rightsNote: "Product marks and claims must be supplied or approved by the user." },
  { id: "clean-educational", name: "Clean Educational", description: "Structured explanations, readable captions, and visual hierarchy.", tone: "minimal", pacing: "balanced", shotDurationRange: [2, 6], transition: "cut", color: { contrast: 1.04, saturation: 0.98, temperature: 0, description: "Accurate, neutral color." }, typography: { title: "Readable sans-serif", captions: "Accessible sans-serif", placement: "bottom" }, sound: { dialoguePriority: "high", musicLevel: "low", notes: "Speech clarity and caption accuracy take priority." }, suitableFor: ["education", "tutorials", "explainer"], rightsNote: "Verify factual overlays and use licensed visual assets." },
  { id: "emotional-story", name: "Emotional Story", description: "Breathing room, expressive close-ups, and a restrained emotional arc.", tone: "emotional", pacing: "slow", shotDurationRange: [3, 8], transition: "motivated", color: { contrast: 1.03, saturation: 0.9, temperature: 2, description: "Gentle warmth without artificial skin tones." }, typography: { title: "Humanist serif", captions: "Soft sans-serif", placement: "bottom" }, sound: { dialoguePriority: "high", musicLevel: "low", notes: "Let pauses carry meaning; music must not overpower dialogue." }, suitableFor: ["storytelling", "profiles", "recap"], rightsNote: "Use only authorized recordings and licensed music." }
];

export function getStyle(id: string): StyleRecipe | undefined {
  return STYLE_LIBRARY.find((style) => style.id === id);
}

export function recommendStyle(input: { tone: string; pacing: string; goal: string }): StyleRecipe {
  const exact = STYLE_LIBRARY.find((style) => style.tone === input.tone && style.pacing === input.pacing);
  if (exact) return exact;
  const goalMatch = STYLE_LIBRARY.find((style) => style.suitableFor.includes(input.goal));
  return goalMatch ?? STYLE_LIBRARY[0]!;
}