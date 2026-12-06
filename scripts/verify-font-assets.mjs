import { readdir, stat } from "node:fs/promises";
import { resolve, join } from "node:path";

const packages = [
  "@fontsource/inter",
  "@fontsource/roboto-mono",
  "@fontsource-variable/inter",
  "@fontsource-variable/montserrat",
  "@fontsource-variable/space-grotesk",
  "@fontsource-variable/roboto",
  "@fontsource-variable/oswald",
  "@fontsource-variable/dm-sans",
  "@fontsource-variable/manrope",
  "@fontsource-variable/plus-jakarta-sans",
  "@fontsource-variable/nunito-sans",
  "@fontsource-variable/lora",
  "@fontsource-variable/playfair-display",
  "@fontsource-variable/archivo"
];

async function findWoff2(directory) {
  const results = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) results.push(...await findWoff2(path));
    else if (entry.isFile() && entry.name.toLowerCase().endsWith(".woff2")) results.push(path);
  }
  return results;
}

let total = 0;
for (const name of packages) {
  const directory = resolve("node_modules", name);
  const metadata = await stat(directory).catch(() => null);
  if (!metadata?.isDirectory()) throw new Error(`Font package is missing: ${name}`);
  const files = await findWoff2(directory);
  if (files.length === 0) throw new Error(`No WOFF2 binaries found in ${name}`);
  total += files.length;
  process.stdout.write(`OK ${name}: ${files.length} WOFF2 files\n`);
}
process.stdout.write(`Verified ${packages.length} self-hosted font packages and ${total} WOFF2 binaries.\n`);
