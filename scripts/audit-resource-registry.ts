import { RESOURCE_REGISTRY } from "../src/assets/registry.js";
import { getOpusMotionStats } from "../src/assets/opus-motion.js";

const statusCounts = Object.fromEntries(
  ["bundled", "generated", "integrated-code", "reference-only", "pending-verification"].map((status) => [
    status,
    RESOURCE_REGISTRY.filter((resource) => resource.status === status).length
  ])
);
const categoryCounts = Object.fromEntries(
  ["font", "template", "transition", "text-effect", "audio", "3d"].map((category) => [
    category,
    RESOURCE_REGISTRY.filter((resource) => resource.category === category).length
  ])
);
const missingRequiredFields = RESOURCE_REGISTRY.filter((resource) =>
  !resource.id || !resource.name || !resource.category || !resource.status || !resource.license || !resource.source || !resource.apply
).map((resource) => resource.id || "(missing id)");
const duplicateIds = RESOURCE_REGISTRY.map((resource) => resource.id).filter((id, index, all) => all.indexOf(id) !== index);
const opus = getOpusMotionStats();
const report = {
  localRegistry: { total: RESOURCE_REGISTRY.length, statusCounts, categoryCounts, missingRequiredFields, duplicateIds },
  opusMotion: opus,
  searchableTotal: RESOURCE_REGISTRY.length + opus.total,
  sixStageStatusField: "not yet normalized; legacy registry status retained"
};
process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
if (missingRequiredFields.length || duplicateIds.length) process.exitCode = 1;
