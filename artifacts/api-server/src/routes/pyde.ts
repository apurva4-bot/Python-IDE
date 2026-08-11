import { Router, type IRouter } from "express";
import { asc, desc, eq, isNull } from "drizzle-orm";
import { db, filesTable, notesTable, projectsTable, snippetsTable } from "@workspace/db";
import {
  CreateFileBody,
  CreateProjectBody,
  CreateSnippetBody,
  DeleteFileParams,
  DeleteProjectParams,
  DeleteSnippetParams,
  ExecutePythonBody,
  FormatPythonBody,
  InstallPackageBody,
  LintPythonBody,
  ListFilesQueryParams,
  ListSnippetsQueryParams,
  UpdateFileBody,
  UpdateFileParams,
  UpdateNotesBody,
} from "@workspace/api-zod";
import { runProcess, runPython } from "../lib/python";

const router: IRouter = Router();

router.get("/projects", async (_req, res): Promise<void> => {
  const projects = await db.select().from(projectsTable).orderBy(desc(projectsTable.createdAt));
  res.json(projects);
});

router.post("/projects", async (req, res): Promise<void> => {
  const parsed = CreateProjectBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [project] = await db.insert(projectsTable).values(parsed.data).returning();
  res.status(201).json(project);
});

router.delete("/projects/:id", async (req, res): Promise<void> => {
  const parsed = DeleteProjectParams.safeParse(req.params);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [project] = await db.select().from(projectsTable).where(eq(projectsTable.id, parsed.data.id));
  if (!project) {
    res.status(404).json({ error: "Project not found" });
    return;
  }
  await db.delete(filesTable).where(eq(filesTable.projectId, project.id));
  await db.delete(projectsTable).where(eq(projectsTable.id, project.id));
  res.sendStatus(204);
});

router.get("/files", async (req, res): Promise<void> => {
  const parsed = ListFilesQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const files = parsed.data.projectId
    ? await db.select().from(filesTable).where(eq(filesTable.projectId, parsed.data.projectId)).orderBy(asc(filesTable.name))
    : await db.select().from(filesTable).where(isNull(filesTable.projectId)).orderBy(asc(filesTable.name));
  res.json(files);
});

router.post("/files", async (req, res): Promise<void> => {
  const parsed = CreateFileBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [file] = await db.insert(filesTable).values(parsed.data).returning();
  res.status(201).json(file);
});

router.put("/files/:id", async (req, res): Promise<void> => {
  const params = UpdateFileParams.safeParse(req.params);
  const body = UpdateFileBody.safeParse(req.body);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }
  const [file] = await db.update(filesTable).set({ ...body.data, updatedAt: new Date() }).where(eq(filesTable.id, params.data.id)).returning();
  if (!file) {
    res.status(404).json({ error: "File not found" });
    return;
  }
  res.json(file);
});

router.delete("/files/:id", async (req, res): Promise<void> => {
  const parsed = DeleteFileParams.safeParse(req.params);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [file] = await db.delete(filesTable).where(eq(filesTable.id, parsed.data.id)).returning();
  if (!file) {
    res.status(404).json({ error: "File not found" });
    return;
  }
  res.sendStatus(204);
});

router.post("/execute", async (req, res): Promise<void> => {
  const parsed = ExecutePythonBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const startedAt = performance.now();
  try {
    const { result, interpreter } = await runPython(["-c", parsed.data.code], parsed.data.stdin ?? "");
    res.json({
      stdout: result.stdout,
      stderr: result.stderr,
      durationMs: Math.round((performance.now() - startedAt) * 100) / 100,
      exitCode: result.exitCode,
      interpreter,
    });
  } catch (error) {
    req.log.error({ err: error }, "Python execution failed");
    res.status(500).json({ error: error instanceof Error ? error.message : "Python execution failed" });
  }
});

router.post("/format", async (req, res): Promise<void> => {
  const parsed = FormatPythonBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  try {
    const { result } = await runPython(["-m", "black", "--quiet", "-"], parsed.data.code, 10_000);
    if (result.exitCode === 0 && result.stdout.trim()) {
      res.json({ code: result.stdout, formatter: "black" });
      return;
    }
    const fallback = await runPython(["-m", "autopep8", "-"], parsed.data.code, 10_000);
    if (fallback.result.exitCode === 0 && fallback.result.stdout.trim()) {
      res.json({ code: fallback.result.stdout, formatter: "autopep8" });
      return;
    }
  } catch (error) {
    req.log.warn({ err: error }, "Python formatter unavailable");
  }
  res.json({ code: parsed.data.code, formatter: "none" });
});

router.post("/lint", async (req, res): Promise<void> => {
  const parsed = LintPythonBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  try {
    const { result } = await runPython(["-m", "pyflakes", "-"], parsed.data.code, 10_000);
    const issues = result.stderr.split("\n").filter(Boolean).map((line) => {
      const match = line.match(/stdin:(\d+):(\d+):\s*(.*)/);
      return {
        line: Number(match?.[1] ?? 1),
        column: Number(match?.[2] ?? 1),
        severity: "error",
        message: match?.[3] ?? line,
      };
    });
    res.json(issues);
  } catch (error) {
    req.log.warn({ err: error }, "Python linter unavailable");
    res.json([]);
  }
});

router.get("/packages", async (_req, res): Promise<void> => {
  try {
    const { result } = await runPython(["-m", "pip", "list", "--format=json"], "", 20_000);
    if (result.exitCode !== 0) {
      res.json([]);
      return;
    }
    res.json(JSON.parse(result.stdout));
  } catch {
    res.json([]);
  }
});

router.post("/packages/install", async (req, res): Promise<void> => {
  const parsed = InstallPackageBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  try {
    const { result } = await runPython(["-m", "pip", "install", parsed.data.packageName], "", 120_000);
    res.json({ success: result.exitCode === 0, message: result.exitCode === 0 ? `Installed ${parsed.data.packageName}.` : result.stderr || "Package install failed." });
  } catch (error) {
    res.status(500).json({ success: false, message: error instanceof Error ? error.message : "Package install failed." });
  }
});

router.post("/packages/uninstall", async (req, res): Promise<void> => {
  const parsed = InstallPackageBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  try {
    const { result } = await runPython(["-m", "pip", "uninstall", "-y", parsed.data.packageName], "", 120_000);
    res.json({ success: result.exitCode === 0, message: result.exitCode === 0 ? `Uninstalled ${parsed.data.packageName}.` : result.stderr || "Package uninstall failed." });
  } catch (error) {
    res.status(500).json({ success: false, message: error instanceof Error ? error.message : "Package uninstall failed." });
  }
});

router.get("/notes", async (_req, res): Promise<void> => {
  const [note] = await db.select().from(notesTable).orderBy(desc(notesTable.updatedAt)).limit(1);
  res.json(note ?? { id: "00000000-0000-0000-0000-000000000000", content: "", updatedAt: new Date() });
});

router.put("/notes", async (req, res): Promise<void> => {
  const parsed = UpdateNotesBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [existing] = await db.select().from(notesTable).limit(1);
  const [note] = existing
    ? await db.update(notesTable).set({ content: parsed.data.content, updatedAt: new Date() }).where(eq(notesTable.id, existing.id)).returning()
    : await db.insert(notesTable).values(parsed.data).returning();
  res.json(note);
});

router.get("/snippets", async (req, res): Promise<void> => {
  const parsed = ListSnippetsQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const snippets = parsed.data.category
    ? await db.select().from(snippetsTable).where(eq(snippetsTable.category, parsed.data.category)).orderBy(asc(snippetsTable.title))
    : await db.select().from(snippetsTable).orderBy(asc(snippetsTable.category), asc(snippetsTable.title));
  res.json(snippets);
});

router.post("/snippets", async (req, res): Promise<void> => {
  const parsed = CreateSnippetBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [snippet] = await db.insert(snippetsTable).values({ ...parsed.data, isCustom: true }).returning();
  res.status(201).json(snippet);
});

router.delete("/snippets/:id", async (req, res): Promise<void> => {
  const parsed = DeleteSnippetParams.safeParse(req.params);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [snippet] = await db.delete(snippetsTable).where(eq(snippetsTable.id, parsed.data.id)).returning();
  if (!snippet) {
    res.status(404).json({ error: "Snippet not found" });
    return;
  }
  res.sendStatus(204);
});

export default router;