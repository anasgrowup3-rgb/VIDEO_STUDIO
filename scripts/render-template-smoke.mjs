import { bundle } from "@remotion/bundler";
import { getCompositions, openBrowser, renderStill } from "@remotion/renderer";
import { createRequire } from "node:module";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";

const require = createRequire(import.meta.url);
const templateIds = ["brush-stroke-reveal","logo-blur-reveal","logo-bounce-drop","logo-mask-wipe","logo-split-reveal","logo-stroke-draw","neon-sign","shatter-reveal","bounce-in-headline","chapter-title","four-tone-mono-titler","glitch-text","gradient-text-sweep","kinetic-word-stack","pixel-typewriter-quote","scramble-text","text-mask-reveal","typewriter","wave-text","camera-shake","card-flip-transition","transition-circle-wipe","ink-spread-transition","flip-page-transition","pixel-mosaic-transition","slide-wipe","whip-pan","bar-chart-anim","line-chart-anim","pourover-drip-fill-gauge","kpi-counter","pixel-candlestick-ohlc","racing-chart","community-chat","end-card","eye-reveal","lower-third-glass-card","character-jumping","social-reel","split-screen","thinking-bubble","wave-hello","bokeh-circles","fireworks-burst","loop-grid-wave","parallax-pan","pencil-draw","pixel-waterfall-cycle","particle-snow","starfield"];
const templateExtraIds = ["QuoteShorts", "LocalBokehCircles", "LocalCardFlipTransition", "LocalSlideWipe", "LocalSocialReel", "CurvableBulbBg", "CurvableEllipseBloom", "CurvableTwoDropsBg", "CurvableCascadingText", "CurvableTypes", "CurvablePastePill", "CurvableSlideReveal", "CurvableTextHover", "CurvableTextSwap", "CurvableTypewriter"];
const effectIds = ["KineticTitle", "WordReveal", "CaptionPop", "LowerThird", "LocalGlitchText", "LocalKineticWordStack", "LocalLowerThirdGlassCard"];
const spatialIds = ["ParallaxCard", "ThreeDScene"];
const transitionIds = ["fade","slide","wipe","flip","clock-wipe","iris","cube","dissolve","zoom-in-out","cross-zoom","linear-blur","blur-slide","film-burn","ripple","swap","push-cut","dreamy-zoom","book-flip","crosswarp","zoom-blur"].map((id) => `Transition-remotion-${id}`);
const allTemplateIds = [...templateIds, ...templateExtraIds];
const ids = [...allTemplateIds, ...effectIds, ...spatialIds, ...transitionIds];
const output = "/tmp/video-studio-template-smoke";
await mkdir(output, { recursive: true });
const serveUrl = await bundle({ entryPoint: require.resolve("../src/index.ts") });
const browser = await openBrowser("chrome", { chromiumOptions: { gl: "swangle" } });
try {
  const compositions = await getCompositions({ serveUrl, inputProps: {}, puppeteerInstance: browser, chromiumOptions: { gl: "swangle" }, logLevel: "error" });
  const byId = new Map(compositions.map((composition) => [composition.id, composition]));
  for (const id of ids) {
    const composition = byId.get(id);
    if (!composition) throw new Error(`Missing registered resource composition: ${id}`);
    await renderStill({
      composition,
      serveUrl,
      output: join(output, `${id}.png`),
      frame: id.startsWith("Transition-remotion-") ? 72 : 0,
      puppeteerInstance: browser,
      chromiumOptions: { gl: "swangle" },
      logLevel: "error",
      timeoutInMilliseconds: 60000
    });
    console.log(`Rendered resource still: ${id}`);
  }
  console.log(`Successfully rendered ${allTemplateIds.length} integrated templates, ${effectIds.length} text effects, ${spatialIds.length} spatial components, and ${transitionIds.length} official transition presentations.`);
} finally {
  await browser.close({ silent: true });
}
