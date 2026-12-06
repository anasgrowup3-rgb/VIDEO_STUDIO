import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";

const require = createRequire(import.meta.url);
const root = dirname(require.resolve("opus-motion-library/package.json"));
const cli = join(root, "cli", "mgl.mjs");
const query = process.argv.slice(2).join(" ").trim();

if (query.length < 2) {
  process.stderr.write('Usage: npm run assets:opus-suggest -- "cinematic title with particles"\n');
  process.exit(2);
}

const output = execFileSync(process.execPath, [cli, "suggest", query, "--json", "--limit", "12"], {
  cwd: root,
  encoding: "utf8",
  maxBuffer: 8 * 1024 * 1024,
  stdio: ["ignore", "pipe", "inherit"]
});
process.stdout.write(output + "\n");
