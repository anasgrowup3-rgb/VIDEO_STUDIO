import { readFile } from "node:fs/promises";
import { CC0_AUDIO_RESOURCES } from "../src/assets/cc0-audio-catalog.js";
import { KENNEY_JINGLE_RESOURCES } from "../src/assets/kenney-jingles-catalog.js";
import { getOpusMotionStats } from "../src/assets/opus-motion.js";

const [registrySource, fontSource] = await Promise.all([
  readFile("src/assets/registry.ts", "utf8"),
  readFile("src/assets/fonts.ts", "utf8")
]);
const directIds = [...registrySource.matchAll(/\{\s*id:\s*"([^"]+)"/g)].map((match) => match[1]!);
const directStatusCounts = Object.fromEntries(
  ["bundled", "generated", "integrated-code", "reference-only", "pending-verification"].map((status) => [
    status, [...registrySource.matchAll(new RegExp('status:\\s*"' + status + '"', "g"))].length
  ])
);
const directCategoryCounts = Object.fromEntries(
  ["font", "template", "transition", "text-effect", "audio", "3d"].map((category) => [
    category, [...registrySource.matchAll(new RegExp('category:\\s*"' + category + '"', "g"))].length
  ])
);
const fontEntries = [...fontSource.matchAll(/\{\s*id:\s*"([^"]+)"[^}]*\}/g)].map((match) => match[0]);
const fontIds = fontEntries.map((entry) => entry.match(/id:\s*"([^"]+)"/)?.[1] ?? "");
const fontStatusCounts: Record<string, number> = { bundled: fontEntries.filter((entry) => /status:\s*"bundled"/.test(entry)).length };
const resources = [...CC0_AUDIO_RESOURCES, ...KENNEY_JINGLE_RESOURCES];
const catalogStatusCounts = Object.fromEntries(
  ["bundled", "generated", "integrated-code", "reference-only", "pending-verification"].map((status) => [
    status, resources.filter((resource) => resource.status === status).length
  ])
);
const statusCounts = Object.fromEntries(
  Object.keys(directStatusCounts).map((status) => [status, (directStatusCounts[status] ?? 0) + (catalogStatusCounts[status] ?? 0) + (fontStatusCounts[status] ?? 0)])
);
const categoryCounts = Object.fromEntries(
  ["font", "template", "transition", "text-effect", "audio", "3d"].map((category) => [
    category,
    resources.filter((resource) => resource.category === category).length
      + (category === "font" ? fontEntries.length : 0)
      + (directCategoryCounts[category] ?? 0)
  ])
);
const catalogMissing = resources.filter((resource) => !resource.id || !resource.name || !resource.category || !resource.status || !resource.license || !resource.source || !resource.apply).map((resource) => resource.id);
const directFieldCounts = {
  source: [...registrySource.matchAll(/source:\s*["']/g)].length,
  license: [...registrySource.matchAll(/license:\s*["']/g)].length,
  apply: [...registrySource.matchAll(/apply:\s*["']/g)].length
};
const missingDirectFields = directIds.length - Math.min(directIds.length, directFieldCounts.source, directFieldCounts.license, directFieldCounts.apply);
const ids = [...directIds, ...fontIds, ...resources.map((resource) => resource.id)];
const duplicateIds = ids.filter((id, index) => ids.indexOf(id) !== index);
const opus = getOpusMotionStats();
const localTotal = ids.length;
const report = {
  localRegistry: {
    total: localTotal,
    directEntries: directIds.length,
    fontEntries: fontEntries.length,
    cc0AudioEntries: CC0_AUDIO_RESOURCES.length,
    kenneyJingleEntries: KENNEY_JINGLE_RESOURCES.length,
    statusCounts,
    categoryCounts,
    missingRequiredCatalogFields: catalogMissing,
    missingDirectRequiredFieldEstimate: missingDirectFields,
    duplicateIds
  },
  opusMotion: opus,
  searchableTotal: localTotal + opus.total,
  sixStageStatusField: "not yet normalized; legacy registry status retained"
};
process.stdout.write(JSON.stringify(report, null, 2) + "\n");
if (catalogMissing.length || missingDirectFields || duplicateIds.length) process.exitCode = 1;
