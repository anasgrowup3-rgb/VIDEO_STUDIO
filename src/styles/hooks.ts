export type HookRecipeCategory = "question" | "curiosity" | "contrast" | "visual" | "action" | "story" | "proof" | "ending";

export type HookRecipe = {
  id: string;
  name: string;
  category: HookRecipeCategory;
  opening: string;
  visualDirection: string;
  retentionBeat: string;
  ending: string;
  suitableFor: string[];
};

export const HOOK_RECIPES: HookRecipe[] = [
  { id: "hook-open-loop", name: "Open loop", category: "curiosity", opening: "The one detail nobody noticed changed everything.", visualDirection: "Start on the most intriguing close-up; withhold the reveal for the first beat.", retentionBeat: "Show two clues, then resolve the promise before the final third.", ending: "Reveal the detail and give one clear takeaway.", suitableFor: ["storytelling", "shorts", "documentary"] },
  { id: "hook-bold-question", name: "Bold question", category: "question", opening: "What would you do if you had only one chance?", visualDirection: "Direct-to-camera or a striking subject framed with negative space.", retentionBeat: "Answer with three escalating examples; change shot on each answer.", ending: "Return to the question with a concise answer.", suitableFor: ["education", "storytelling", "promotion"] },
  { id: "hook-before-after", name: "Before / after contrast", category: "contrast", opening: "This is where we started. Look where we ended up.", visualDirection: "Flash the finished result for one second, then hard cut to the starting state.", retentionBeat: "Alternate progress details with short glimpses of the final result.", ending: "Hold the final result long enough to read and compare.", suitableFor: ["transformation", "product", "tutorial"] },
  { id: "hook-visual-impact", name: "Visual impact", category: "visual", opening: "Let the image speak before the first word.", visualDirection: "Open with the strongest movement, macro detail, reveal or unexpected composition; no logo intro.", retentionBeat: "Use a motivated cut or reframing every 1–2 seconds while the visual story develops.", ending: "Finish on a clean hero frame with a restrained title.", suitableFor: ["showreel", "travel", "product", "music"] },
  { id: "hook-in-motion", name: "Action in progress", category: "action", opening: "Begin at the exact moment something happens.", visualDirection: "Start mid-action; cut away before the action fully resolves.", retentionBeat: "Replay or widen the action later to reveal context, then show the consequence.", ending: "Resolve the action and land on its result.", suitableFor: ["sports", "events", "gaming", "tutorial"] },
  { id: "hook-story-moment", name: "In the middle of the story", category: "story", opening: "I almost walked away. Then I saw this.", visualDirection: "Open on a consequential moment, then use a brief visual flashback to establish context.", retentionBeat: "Build a simple setup → obstacle → decision → result sequence.", ending: "Close with what changed and why it matters.", suitableFor: ["personal-story", "documentary", "creator"] },
  { id: "hook-unpopular-truth", name: "Unexpected contrast", category: "contrast", opening: "The obvious solution was the one thing that did not work.", visualDirection: "Pair the expected image with an immediate contradictory result.", retentionBeat: "Explain the misconception, show evidence, then demonstrate the alternative.", ending: "State the better approach without exaggeration.", suitableFor: ["education", "review", "business"] },
  { id: "hook-proof-first", name: "Proof first", category: "proof", opening: "Here is the result. Now let me show you how it happened.", visualDirection: "Lead with a measurable result or finished artifact, then cut to process footage.", retentionBeat: "Use three short process milestones and keep evidence on screen.", ending: "Return to the result and summarize the method.", suitableFor: ["case-study", "tutorial", "product"] },
  { id: "hook-three-beats", name: "Three-beat promise", category: "curiosity", opening: "Three small changes made the biggest difference.", visualDirection: "Show three fast visual flashes, each labeled with a short keyword.", retentionBeat: "Deliver one useful payoff per beat; use a progress marker to signal what remains.", ending: "Recap the three changes in one final frame.", suitableFor: ["education", "tips", "tutorial"] },
  { id: "hook-human-detail", name: "Human detail", category: "story", opening: "I remember the sound before I remember the place.", visualDirection: "Open with a tactile detail, natural sound or expressive reaction rather than a wide establishing shot.", retentionBeat: "Expand from detail to person to place to meaning.", ending: "Echo the opening image or sound for emotional closure.", suitableFor: ["documentary", "travel", "profile"] },
  { id: "hook-direct-challenge", name: "Direct challenge", category: "action", opening: "Give me 20 seconds and I will show you the difference.", visualDirection: "Use a direct-to-camera challenge with a visible timer or clear task in frame.", retentionBeat: "Show progress and obstacles; avoid filler between milestones.", ending: "Show the completed challenge and invite a specific next action.", suitableFor: ["creator", "fitness", "tutorial"] },
  { id: "hook-looped-ending", name: "Looped ending", category: "ending", opening: "Watch the last second closely.", visualDirection: "Plant a visual or spoken phrase in the opening that can naturally connect to the final frame.", retentionBeat: "Build context toward the planted detail without revealing it too early.", ending: "Match the final frame or phrase to the opening for a seamless replay.", suitableFor: ["shorts", "reels", "tiktok"] }
];

export function getHookRecipe(id: string): HookRecipe | undefined {
  return HOOK_RECIPES.find((recipe) => recipe.id === id);
}
