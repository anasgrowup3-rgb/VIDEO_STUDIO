import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

let directory = "";

beforeEach(async () => {
  directory = await mkdtemp(join(tmpdir(), "video-studio-projects-"));
  process.env.VIDEO_STUDIO_PROJECTS_DIR = directory;
  vi.resetModules();
});

afterEach(async () => {
  await rm(directory, { recursive: true, force: true });
  delete process.env.VIDEO_STUDIO_PROJECTS_DIR;
});

describe("project storage", () => {
  it("creates, lists and restores a saved editor snapshot", async () => {
    const store = await import("../src/projects/store");
    const created = await store.saveProject(undefined, {
      name: "Travel short",
      data: { title: "A journey", trimStart: 2.5, brief: { platform: "tiktok" } }
    });

    expect(created.id).toMatch(/^[0-9a-f-]{36}$/);
    expect(await store.listProjects()).toEqual([{
      id: created.id,
      name: "Travel short",
      createdAt: created.createdAt,
      updatedAt: created.updatedAt
    }]);
    expect(await store.getProject(created.id)).toEqual(created);
  });

  it("updates an existing project without changing its creation timestamp", async () => {
    const store = await import("../src/projects/store");
    const created = await store.saveProject(undefined, { name: "Draft", data: { title: "First" } });
    const updated = await store.saveProject(created.id, { name: "Final cut", data: { title: "Second" } });

    expect(updated.id).toBe(created.id);
    expect(updated.createdAt).toBe(created.createdAt);
    expect(Date.parse(updated.updatedAt)).toBeGreaterThanOrEqual(Date.parse(created.updatedAt));
    expect(updated.data).toEqual({ title: "Second" });
  });

  it("rejects invalid identifiers and malformed project payloads", async () => {
    const store = await import("../src/projects/store");
    await expect(store.getProject("../../outside")).rejects.toThrow("Invalid project identifier.");
    await expect(store.saveProject(undefined, { name: "", data: {} })).rejects.toThrow();
  });
});
