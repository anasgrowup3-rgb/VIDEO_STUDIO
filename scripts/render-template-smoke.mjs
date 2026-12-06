import { bundle } from "@remotion/bundler";
import { getCompositions, openBrowser, renderMedia, renderStill, selectComposition } from "@remotion/renderer";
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
    if (id.startsWith("Transition-remotion-")) {
      await renderStill({
        composition,
        serveUrl,
        output: join(output, `${id}.png`),
        frame: 72,
        scale: 0.5,
        puppeteerInstance: browser,
        chromiumOptions: { gl: "swangle" },
        logLevel: "error",
        timeoutInMilliseconds: 60000
      });
      console.log(`Rendered transition presentation frame: ${id}`);
    } else {
      const selected = await selectComposition({ serveUrl, id, inputProps: {}, puppeteerInstance: browser, chromiumOptions: { gl: "swangle" }, logLevel: "error" });
      const lastFrame = Math.max(0, Math.min(29, selected.durationInFrames - 1));
      await renderMedia({
        composition: selected,
        serveUrl,
        codec: "h264",
        outputLocation: join(output, `${id}.mp4`),
        frameRange: [0, lastFrame],
        scale: 0.5,
        puppeteerInstance: browser,
        chromiumOptions: { gl: "swangle" },
        logLevel: "error",
        timeoutInMilliseconds: 60000
      });
      console.log(`Rendered animated resource clip: ${id} (0-${lastFrame})`);
    }
  }
  console.log(`Successfully rendered ${allTemplateIds.length} integrated templates, ${effectIds.length} text effects, ${spatialIds.length} spatial components, and ${transitionIds.length} official transition presentations.`);
} finally {
  await browser.close({ silent: true });
}
