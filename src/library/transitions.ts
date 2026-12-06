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

export const TRANSITION_LIBRARY = [
  { id: "fade", label: "Fade", category: "classic", factory: () => fade() },
  { id: "slide", label: "Slide", category: "classic", factory: () => slide() },
  { id: "wipe", label: "Wipe", category: "classic", factory: () => wipe() },
  { id: "flip", label: "Flip", category: "3d", factory: () => flip() },
  { id: "clock-wipe", label: "Clock Wipe", category: "shape", factory: () => clockWipe() },
  { id: "iris", label: "Iris", category: "shape", factory: () => iris() },
  { id: "cube", label: "Cube", category: "3d", factory: () => cube() },
  { id: "dissolve", label: "Dissolve", category: "cinematic", factory: () => dissolve() },
  { id: "zoom-in-out", label: "Zoom In/Out", category: "motion", factory: () => zoomInOut() },
  { id: "cross-zoom", label: "Cross Zoom", category: "motion", factory: () => crossZoom() },
  { id: "linear-blur", label: "Linear Blur", category: "motion", factory: () => linearBlur() },
  { id: "blur-slide", label: "Blur Slide", category: "motion", factory: () => blurSlide() },
  { id: "film-burn", label: "Film Burn", category: "cinematic", factory: () => filmBurn() },
  { id: "ripple", label: "Ripple", category: "distortion", factory: () => ripple() },
  { id: "swap", label: "Swap", category: "3d", factory: () => swap() },
  { id: "push-cut", label: "Push Cut", category: "impact", factory: () => pushCut() },
  { id: "dreamy-zoom", label: "Dreamy Zoom", category: "cinematic", factory: () => dreamyZoom() },
  { id: "book-flip", label: "Book Flip", category: "3d", factory: () => bookFlip() },
  { id: "crosswarp", label: "Crosswarp", category: "distortion", factory: () => crosswarp() },
  { id: "zoom-blur", label: "Zoom Blur", category: "motion", factory: () => zoomBlur() }
] as const;

export type TransitionId = (typeof TRANSITION_LIBRARY)[number]["id"];

export function createTransitionPresentation(id: TransitionId) {
  const entry = TRANSITION_LIBRARY.find((item) => item.id === id);
  if (!entry) throw new Error(`Unknown transition presentation: ${id}`);
  return entry.factory();
}
