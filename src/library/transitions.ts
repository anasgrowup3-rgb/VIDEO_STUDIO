import type { TransitionPresentation } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import { wipe } from "@remotion/transitions/wipe";
import { flip } from "@remotion/transitions/flip";
import { clockWipe } from "@remotion/transitions/clock-wipe";
import { iris } from "@remotion/transitions/iris";
import { cube } from "@remotion/transitions/cube";
import { dissolve } from "@remotion/transitions/dissolve";
import { zoomInOut } from "@remotion/transitions/zoom-in-out";
import { crossZoom } from "@remotion/transitions/cross-zoom";
import { linearBlur } from "@remotion/transitions/linear-blur";
import { blurSlide } from "@remotion/transitions/blur-slide";
import { filmBurn } from "@remotion/transitions/film-burn";
import { ripple } from "@remotion/transitions/ripple";
import { swap } from "@remotion/transitions/swap";
import { pushCut } from "@remotion/transitions/push-cut";
import { dreamyZoom } from "@remotion/transitions/dreamy-zoom";
import { bookFlip } from "@remotion/transitions/book-flip";
import { crosswarp } from "@remotion/transitions/crosswarp";
import { zoomBlur } from "@remotion/transitions/zoom-blur";

export type TransitionDimensions = { width: number; height: number };
const DEFAULT_TRANSITION_DIMENSIONS: TransitionDimensions = { width: 1920, height: 1080 };
export type UniversalTransitionPresentation = TransitionPresentation<Record<string, unknown>>;
const normalize = (presentation: unknown): UniversalTransitionPresentation => presentation as UniversalTransitionPresentation;

export const TRANSITION_LIBRARY = [
  { id: "fade", label: "Fade", category: "classic", factory: (_d: TransitionDimensions = DEFAULT_TRANSITION_DIMENSIONS) => normalize(fade({})) },
  { id: "slide", label: "Slide", category: "classic", factory: (_d: TransitionDimensions = DEFAULT_TRANSITION_DIMENSIONS) => normalize(slide({})) },
  { id: "wipe", label: "Wipe", category: "classic", factory: (_d: TransitionDimensions = DEFAULT_TRANSITION_DIMENSIONS) => normalize(wipe({})) },
  { id: "flip", label: "Flip", category: "3d", factory: (_d: TransitionDimensions = DEFAULT_TRANSITION_DIMENSIONS) => normalize(flip({})) },
  { id: "clock-wipe", label: "Clock Wipe", category: "shape", factory: (d: TransitionDimensions = DEFAULT_TRANSITION_DIMENSIONS) => normalize(clockWipe(d)) },
  { id: "iris", label: "Iris", category: "shape", factory: (d: TransitionDimensions = DEFAULT_TRANSITION_DIMENSIONS) => normalize(iris(d)) },
  { id: "cube", label: "Cube", category: "3d", factory: (_d: TransitionDimensions = DEFAULT_TRANSITION_DIMENSIONS) => normalize(cube({ direction: "from-right" })) },
  { id: "dissolve", label: "Dissolve", category: "cinematic", factory: (_d: TransitionDimensions = DEFAULT_TRANSITION_DIMENSIONS) => normalize(dissolve({})) },
  { id: "zoom-in-out", label: "Zoom In/Out", category: "motion", factory: (_d: TransitionDimensions = DEFAULT_TRANSITION_DIMENSIONS) => normalize(zoomInOut({})) },
  { id: "cross-zoom", label: "Cross Zoom", category: "motion", factory: (_d: TransitionDimensions = DEFAULT_TRANSITION_DIMENSIONS) => normalize(crossZoom({})) },
  { id: "linear-blur", label: "Linear Blur", category: "motion", factory: (_d: TransitionDimensions = DEFAULT_TRANSITION_DIMENSIONS) => normalize(linearBlur({})) },
  { id: "blur-slide", label: "Blur Slide", category: "motion", factory: (_d: TransitionDimensions = DEFAULT_TRANSITION_DIMENSIONS) => normalize(blurSlide({})) },
  { id: "film-burn", label: "Film Burn", category: "cinematic", factory: (_d: TransitionDimensions = DEFAULT_TRANSITION_DIMENSIONS) => normalize(filmBurn({})) },
  { id: "ripple", label: "Ripple", category: "distortion", factory: (_d: TransitionDimensions = DEFAULT_TRANSITION_DIMENSIONS) => normalize(ripple({})) },
  { id: "swap", label: "Swap", category: "3d", factory: (_d: TransitionDimensions = DEFAULT_TRANSITION_DIMENSIONS) => normalize(swap({})) },
  { id: "push-cut", label: "Push Cut", category: "impact", factory: (_d: TransitionDimensions = DEFAULT_TRANSITION_DIMENSIONS) => normalize(pushCut({})) },
  { id: "dreamy-zoom", label: "Dreamy Zoom", category: "cinematic", factory: (_d: TransitionDimensions = DEFAULT_TRANSITION_DIMENSIONS) => normalize(dreamyZoom({})) },
  { id: "book-flip", label: "Book Flip", category: "3d", factory: (_d: TransitionDimensions = DEFAULT_TRANSITION_DIMENSIONS) => normalize(bookFlip({})) },
  { id: "crosswarp", label: "Crosswarp", category: "distortion", factory: (_d: TransitionDimensions = DEFAULT_TRANSITION_DIMENSIONS) => normalize(crosswarp({})) },
  { id: "zoom-blur", label: "Zoom Blur", category: "motion", factory: (_d: TransitionDimensions = DEFAULT_TRANSITION_DIMENSIONS) => normalize(zoomBlur({})) }
] as const;

export type TransitionId = (typeof TRANSITION_LIBRARY)[number]["id"];

export function createTransitionPresentation(id: TransitionId, dimensions: TransitionDimensions = DEFAULT_TRANSITION_DIMENSIONS): UniversalTransitionPresentation {
  const entry = TRANSITION_LIBRARY.find((item) => item.id === id);
  if (!entry) throw new Error(`Unknown transition presentation: ${id}`);
  return entry.factory(dimensions);
}
