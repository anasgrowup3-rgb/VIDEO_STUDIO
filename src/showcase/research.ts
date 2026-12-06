import { lookup } from "node:dns/promises";
import { isIP } from "node:net";
import { request as httpsRequest } from "node:https";
import type { RequestOptions as HttpsRequestOptions } from "node:https";
import { z } from "zod";

export const ShowcaseResearchRequestSchema = z.object({
  url: z.string().url().max(2048),
  tone: z.enum(["polished", "cinematic", "energetic", "playful", "minimal"]).default("polished"),
  platform: z.enum(["youtube", "youtube-shorts", "tiktok", "instagram-reels"]).default("youtube-shorts"),
  durationSeconds: z.number().int().min(15).max(45).default(24)
}).strict();

export type ShowcaseResearch = {
  sourceType: "github" | "website";
  sourceUrl: string;
  projectName: string;
  tagline: string;
  description: string;
  features: string[];
  language?: string;
  topics: string[];
  homepage?: string;
  license?: string;
  stars?: number;
  ogImageUrl?: string;
  researchNotes: string[];
};

export type ShowcaseBeat = { id: string; label: string; narration: string; onScreenText: string; durationSeconds: number };

function cleanText(value: string): string {
  return value.replace(/<[^>]*>/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/\s+/g, " ").trim().slice(0, 1000);
}

function privateAddress(address: string): boolean {
  if (isIP(address) === 4) {
    const octets = address.split(".").map(Number);
    const a = octets[0] ?? 0, b = octets[1] ?? 0;
    return a === 0 || a === 10 || a === 127 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || (a === 100 && b >= 64 && b <= 127) || (a >= 224);
  }
  const lower = address.toLowerCase();
  if (lower.startsWith("::ffff:")) { const mapped = lower.slice(7); if (isIP(mapped) === 4) return privateAddress(mapped); }
  return lower === "::" || lower === "::1" || lower.startsWith("fc") || lower.startsWith("fd") || lower.startsWith("fe80:") || lower.startsWith("ff");
}

async function fetchHttpsHtml(input: URL, redirects = 0): Promise<string> {
  if (input.protocol !== "https:" || input.username || input.password || (input.port && input.port !== "443") || redirects > 3) throw new Error("Only public HTTPS websites on the standard port are supported.");
  const hostname = input.hostname.toLowerCase();
  if (hostname === "localhost" || hostname.endsWith(".localhost") || hostname.endsWith(".local") || isIP(hostname) && privateAddress(hostname)) throw new Error("Private and local network addresses are blocked.");
  const addresses = await lookup(hostname, { all: true, verbatim: true });
  if (!addresses.length || addresses.some((entry) => privateAddress(entry.address))) throw new Error("Website resolves to a private or restricted network address.");
  const selected = addresses[0]!;
  const pinnedLookup = (( _host: string, _options: unknown, callback: (error: NodeJS.ErrnoException | null, address: string, family: number) => void) => callback(null, selected.address, selected.family)) as NonNullable<HttpsRequestOptions["lookup"]>;
  const response = await new Promise<{ status: number; location?: string; contentType: string; body: string }>((resolvePromise, reject) => {
    const req = httpsRequest({
      hostname, port: 443, path: `${input.pathname}${input.search}`, method: "GET",
      headers: { "User-Agent": "VIDEO_STUDIO-ShowcaseResearch/1.0", Accept: "text/html" },
      lookup: pinnedLookup, servername: hostname
    }, (res) => {
      const status = res.statusCode ?? 0;
      const location = res.headers.location;
      const contentType = String(res.headers["content-type"] ?? "");
      if ([301, 302, 303, 307, 308].includes(status) && location) { res.resume(); resolvePromise({ status, location, contentType, body: "" }); return; }
      if (status < 200 || status >= 300) { res.resume(); reject(new Error(`Website returned HTTP ${status}.`)); return; }
      if (!contentType.toLowerCase().includes("text/html")) { res.resume(); reject(new Error("Website did not return HTML content.")); return; }
      const chunks: Buffer[] = [];
      let size = 0;
      res.on("data", (chunk: Buffer) => {
        size += chunk.length;
        if (size > 1_000_000) { req.destroy(new Error("Website HTML exceeds the 1 MB research limit.")); return; }
        chunks.push(chunk);
      });
      res.on("end", () => resolvePromise({ status, contentType, body: Buffer.concat(chunks).toString("utf8") }));
      res.on("error", reject);
    });
    req.setTimeout(8000, () => req.destroy(new Error("Website research timed out.")));
    req.on("error", reject);
    req.end();
  });
  if (response.location) return fetchHttpsHtml(new URL(response.location, input), redirects + 1);
  return response.body;
}

export function isPublicAddress(address: string): boolean { return isIP(address) !== 0 && !privateAddress(address); }

function meta(html: string, key: string): string {
  const escaped = key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const patterns = [
    new RegExp(`<meta[^>]+(?:property|name)=["']${escaped}["'][^>]+content=["']([^"']+)["'][^>]*>`, "i"),
    new RegExp(`<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["']${escaped}["'][^>]*>`, "i")
  ];
  for (const pattern of patterns) { const match = html.match(pattern); if (match?.[1]) return cleanText(match[1]); }
  return "";
}

export function parseWebsiteResearch(url: string, html: string): ShowcaseResearch {
  const title = meta(html, "og:title") || cleanText(html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? "") || new URL(url).hostname;
  const description = meta(html, "og:description") || meta(html, "description") || "A digital product built to solve a specific problem.";
  const headings = [...html.matchAll(/<(?:h1|h2|h3|li)[^>]*>([\s\S]*?)<\/(?:h1|h2|h3|li)>/gi)].map((match) => cleanText(match[1] ?? "")).filter((value) => value.length > 8 && value.length < 120);
  const features = [...new Set(headings)].slice(0, 5);
  return {
    sourceType: "website", sourceUrl: url, projectName: title, tagline: description.slice(0, 120),
    description, features: features.length ? features : [description], topics: [],
    homepage: url, ogImageUrl: meta(html, "og:image"),
    researchNotes: ["Public website metadata and visible headings were parsed.", "Feature bullets are extracted from page headings/list items; verify claims before publishing."]
  };
}

async function githubResearch(url: URL): Promise<ShowcaseResearch> {
  const match = url.pathname.match(/^\/([^/]+)\/([^/]+)\/?$/);
  if (!match) throw new Error("Use a repository URL in the form https://github.com/owner/repository.");
  const owner = match[1]!, repository = match[2]!.replace(/\.git$/i, "");
  const response = await fetch(`https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repository)}`, {
    headers: { Accept: "application/vnd.github+json", "User-Agent": "VIDEO_STUDIO-ShowcaseResearch/1.0" },
    signal: AbortSignal.timeout(10_000)
  });
  if (!response.ok) throw new Error(`GitHub repository research failed (HTTP ${response.status}).`);
  const repo = await response.json() as { name: string; full_name: string; html_url: string; description: string | null; homepage: string | null; language: string | null; topics?: string[]; stargazers_count: number; license?: { spdx_id?: string } | null };
  let readme = "";
  try {
    const readmeResponse = await fetch(`https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repository)}/readme`, {
      headers: { Accept: "application/vnd.github.raw+json", "User-Agent": "VIDEO_STUDIO-ShowcaseResearch/1.0" },
      signal: AbortSignal.timeout(10_000)
    });
    if (readmeResponse.ok) readme = (await readmeResponse.text()).slice(0, 100_000);
  } catch { /* Repository metadata remains useful if README retrieval is unavailable. */ }
  const headings = [...readme.matchAll(/^#{1,3}\s+(.+)$/gm)].map((match) => cleanText(match[1] ?? ""));
  const bullets = [...readme.matchAll(/^[-*]\s+(.+)$/gm)].map((match) => cleanText(match[1] ?? ""));
  const description = repo.description || headings[0] || `${repo.name} is an open-source software project.`;
  const features = [...new Set([...bullets, ...headings.slice(1)])].filter((value) => value.length > 8 && value.length < 140).slice(0, 5);
  let homepage: string | undefined;
  try { if (repo.homepage) { const candidate = new URL(repo.homepage); if (candidate.protocol === "https:" || candidate.protocol === "http:") homepage = candidate.toString(); } } catch { homepage = undefined; }
  return {
    sourceType: "github", sourceUrl: repo.html_url, projectName: repo.name,
    tagline: description.slice(0, 120), description,
    features: features.length ? features : (repo.topics ?? []).slice(0, 5),
    language: repo.language ?? undefined, topics: repo.topics ?? [],
    homepage, license: repo.license?.spdx_id,
    stars: repo.stargazers_count,
    researchNotes: ["Public GitHub repository metadata was retrieved from the GitHub REST API.", readme ? "README headings and feature bullets were extracted." : "README could not be retrieved; only repository metadata is used.", "Verify all extracted feature claims before publishing."]
  };
}

export async function researchShowcaseProject(rawUrl: string): Promise<ShowcaseResearch> {
  const url = new URL(rawUrl);
  url.hash = "";
  url.search = "";
  if (url.hostname.toLowerCase() === "github.com") return githubResearch(url);
  const html = await fetchHttpsHtml(url);
  return parseWebsiteResearch(url.toString(), html);
}

export function createShowcaseBeats(research: ShowcaseResearch, durationSeconds = 24): ShowcaseBeat[] {
  const duration = Math.max(15, Math.min(45, Math.round(durationSeconds)));
  const feature = research.features[0] ?? research.description;
  const second = research.features[1] ?? "A clearer, faster workflow.";
  const third = research.features[2] ?? "Built to help people get more done.";
  const first = Math.round(duration * 0.2);
  const secondDuration = Math.round(duration * 0.28);
  const thirdDuration = Math.round(duration * 0.32);
  const durations = [first, secondDuration, thirdDuration, duration - first - secondDuration - thirdDuration];
  return [
    { id: "hook", label: "The hook", narration: `Meet ${research.projectName}. ${research.tagline}`, onScreenText: research.projectName, durationSeconds: durations[0]! },
    { id: "problem", label: "The promise", narration: research.description, onScreenText: research.tagline, durationSeconds: durations[1]! },
    { id: "features", label: "The proof", narration: [feature, second, third].join(". "), onScreenText: [feature, second, third].join(" · "), durationSeconds: durations[2]! },
    { id: "cta", label: "The close", narration: "Explore it. Try it. Make something better.", onScreenText: research.homepage || research.sourceUrl, durationSeconds: durations[3]! }
  ];
}
