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

export type UniversalTransitionPresentation = TransitionPresentation<Record<string, unknown>>;

const normalize = (presentation: unknown): UniversalTransitionPresentation =>
  presentation as UniversalTransitionPresentation;

export const TRANSITION_LIBRARY = [
  { id: "fade", label: "Fade", category: "classic", factory: () => normalize(fade()) },
  { id: "slide", label: "Slide", category: "classic", factory: () => normalize(slide()) },
  { id: "wipe", label: "Wipe", category: "classic", factory: () => normalize(wipe()) },
  { id: "flip", label: "Flip", category: "3d", factory: () => normalize(flip()) },
  { id: "clock-wipe", label: "Clock Wipe", category: "shape", factory: () => normalize(clockWipe({})) },
  { id: "iris", label: "Iris", category: "shape", factory: () => normalize(iris({})) },
  { id: "cube", label: "Cube", category: "3d", factory: () => normalize(cube({})) },
  { id: "dissolve", label: "Dissolve", category: "cinematic", factory: () => normalize(dissolve({})) },
  { id: "zoom-in-out", label: "Zoom In/Out", category: "motion", factory: () => normalize(zoomInOut({})) },
  { id: "cross-zoom", label: "Cross Zoom", category: "motion", factory: () => normalize(crossZoom({})) },
  { id: "linear-blur", label: "Linear Blur", category: "motion", factory: () => normalize(linearBlur({})) },
  { id: "blur-slide", label: "Blur Slide", category: "motion", factory: () => normalize(blurSlide()) },
  { id: "film-burn", label: "Film Burn", category: "cinematic", factory: () => normalize(filmBurn({})) },
  { id: "ripple", label: "Ripple", category: "distortion", factory: () => normalize(ripple({})) },
  { id: "swap", label: "Swap", category: "3d", factory: () => normalize(swap({})) },
  { id: "push-cut", label: "Push Cut", category: "impact", factory: () => normalize(pushCut()) },
  { id: "dreamy-zoom", label: "Dreamy Zoom", category: "cinematic", factory: () => normalize(dreamyZoom({})) },
  { id: "book-flip", label: "Book Flip", category: "3d", factory: () => normalize(bookFlip({})) },
  { id: "crosswarp", label: "Crosswarp", category: "distortion", factory: () => normalize(crosswarp({})) },
  { id: "zoom-blur", label: "Zoom Blur", category: "motion", factory: () => normalize(zoomBlur({})) }
] as const;

export type TransitionId = (typeof TRANSITION_LIBRARY)[number]["id"];

export function createTransitionPresentation(id: TransitionId): UniversalTransitionPresentation {
  const entry = TRANSITION_LIBRARY.find((item) => item.id === id);
  if (!entry) throw new Error(`Unknown transition presentation: ${id}`);
  return entry.factory();
}
