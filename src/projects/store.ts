import { randomUUID } from "node:crypto";
import { mkdir, readFile, readdir, rename, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { z } from "zod";

const ProjectPayloadSchema = z.object({
  name: z.string().trim().min(1).max(120),
  data: z.record(z.string(), z.unknown())
});

const ProjectDocumentSchema = ProjectPayloadSchema.extend({
  id: z.string().uuid(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime()
});

export type ProjectDocument = z.infer<typeof ProjectDocumentSchema>;
export type ProjectSummary = Pick<ProjectDocument, "id" | "name" | "createdAt" | "updatedAt">;

const projectsDirectory = resolve(process.env.VIDEO_STUDIO_PROJECTS_DIR ?? "projects");

function projectPath(id: string): string {
  if (!z.string().uuid().safeParse(id).success) throw new Error("Invalid project identifier.");
  return join(projectsDirectory, `${id}.json`);
}

async function readProject(id: string): Promise<ProjectDocument | null> {
  try {
    const raw = await readFile(projectPath(id), "utf8");
    return ProjectDocumentSchema.parse(JSON.parse(raw));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw error;
  }
}

export async function listProjects(): Promise<ProjectSummary[]> {
  await mkdir(projectsDirectory, { recursive: true });
  const files = (await readdir(projectsDirectory)).filter((file) => /^[0-9a-f-]{36}\.json$/i.test(file));
  const projects = await Promise.all(files.map(async (file) => {
    const id = file.slice(0, -5);
    return readProject(id);
  }));
  return projects
    .filter((project): project is ProjectDocument => project !== null)
    .map(({ id, name, createdAt, updatedAt }) => ({ id, name, createdAt, updatedAt }))
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export async function getProject(id: string): Promise<ProjectDocument | null> {
  return readProject(id);
}

export async function saveProject(id: string | undefined, input: unknown): Promise<ProjectDocument> {
  const parsed = ProjectPayloadSchema.parse(input);
  const projectId = id ?? randomUUID();
  const path = projectPath(projectId);
  await mkdir(projectsDirectory, { recursive: true });
  const existing = await readProject(projectId);
  const now = new Date().toISOString();
  const project = ProjectDocumentSchema.parse({
    id: projectId,
    name: parsed.name,
    data: parsed.data,
    createdAt: existing?.createdAt ?? now,
    updatedAt: now
  });
  const temporaryPath = `${path}.${randomUUID()}.tmp`;
  await writeFile(temporaryPath, JSON.stringify(project, null, 2), { encoding: "utf8", flag: "wx" });
  await rename(temporaryPath, path);
  return project;
}
