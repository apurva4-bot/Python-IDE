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
  GenerateRequirementsBody,
  FormatPythonBody,
  InstallPackageBody,
  InstallRequirementsBody,
  LintPythonBody,
  ListFilesQueryParams,
  ListSnippetsQueryParams,
  PreviewPythonGuiBody,
  PreviewPythonPlotBody,
  RunTerminalCommandBody,
  StopPythonExecutionBody,
  UpdateFileBody,
  UpdateFileParams,
  UpdateNotesBody,
  UpgradePackageBody,
} from "@workspace/api-zod";
import { detectPython, parseTerminalCommand, runPip, runProcess, runPython, stopProcess } from "../lib/python";
import { writeFile, mkdtemp, readFile, rm, mkdir, readdir, stat } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

const router: IRouter = Router();
const workspaceOutputDir = join(process.cwd(), "output");
const imageMimeTypes: Record<string, string> = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".webp": "image/webp",
};
const maxPreviewImageBytes = 8 * 1024 * 1024;
const maxPreviewImages = 8;

type ImageSnapshot = { signature: string; name: string; mimeType: string; absolutePath: string };

async function snapshotWorkspaceImages(): Promise<Map<string, ImageSnapshot>> {
  await mkdir(workspaceOutputDir, { recursive: true });
  const snapshots = new Map<string, ImageSnapshot>();
  const walk = async (directory: string): Promise<void> => {
    const entries = await readdir(directory, { withFileTypes: true });
    for (const entry of entries) {
      const absolutePath = join(directory, entry.name);
      if (entry.isDirectory()) {
        await walk(absolutePath);
        continue;
      }
      if (!entry.isFile()) continue;
      const extension = entry.name.slice(entry.name.lastIndexOf(".")).toLowerCase();
      const mimeType = imageMimeTypes[extension];
      if (!mimeType) continue;
      const fileStats = await stat(absolutePath);
      const relativeName = absolutePath.slice(workspaceOutputDir.length + 1);
      snapshots.set(relativeName, {
        signature: `${fileStats.size}:${fileStats.mtimeMs}`,
        name: relativeName,
        mimeType,
        absolutePath,
      });
    }
  };
  await walk(workspaceOutputDir);
  return snapshots;
}

async function encodeNewImages(before: Map<string, ImageSnapshot>, after: Map<string, ImageSnapshot>) {
  const images = [];
  for (const [name, image] of after) {
    if (images.length >= maxPreviewImages) break;
    if (before.get(name)?.signature === image.signature) continue;
    const fileStats = await stat(image.absolutePath);
    if (fileStats.size > maxPreviewImageBytes) continue;
    const contents = await readFile(image.absolutePath);
    images.push({
      name: image.name,
      mimeType: image.mimeType,
      dataUrl: `data:${image.mimeType};base64,${contents.toString("base64")}`,
      sizeBytes: fileStats.size,
    });
  }
  return images;
}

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
    const imagesBefore = await snapshotWorkspaceImages();
    const { result, interpreter } = await runPython(["-c", parsed.data.code], parsed.data.stdin ?? "", 8_000, parsed.data.runId);
    const imagesAfter = await snapshotWorkspaceImages();
    res.json({
      stdout: result.stdout,
      stderr: result.stderr,
      durationMs: Math.round((performance.now() - startedAt) * 100) / 100,
      exitCode: result.exitCode,
      interpreter,
      runId: parsed.data.runId ?? null,
      images: await encodeNewImages(imagesBefore, imagesAfter),
    });
  } catch (error) {
    req.log.error({ err: error }, "Python execution failed");
    res.status(500).json({ error: error instanceof Error ? error.message : "Python execution failed" });
  }
});

router.post("/execute/stop", async (req, res): Promise<void> => {
  const parsed = StopPythonExecutionBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const stopped = stopProcess(parsed.data.runId);
  res.json({ stopped, message: stopped ? "Execution stopped." : "No active execution found for that run." });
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
    const { result } = await runPython(["-c", "import importlib.metadata, json\npackages = {}\nfor distribution in importlib.metadata.distributions():\n    name = distribution.metadata.get('Name') or distribution.name\n    packages[name.lower()] = {'name': name, 'version': distribution.version}\nprint(json.dumps(sorted(packages.values(), key=lambda item: item['name'].lower())))"], "", 20_000);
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
    const { result } = await runPip(["install", parsed.data.packageName], "", 120_000);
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
    const { result } = await runPip(["uninstall", parsed.data.packageName], "", 120_000);
    res.json({ success: result.exitCode === 0, message: result.exitCode === 0 ? `Uninstalled ${parsed.data.packageName}.` : result.stderr || "Package uninstall failed." });
  } catch (error) {
    res.status(500).json({ success: false, message: error instanceof Error ? error.message : "Package uninstall failed." });
  }
});

router.post("/packages/upgrade", async (req, res): Promise<void> => {
  const parsed = UpgradePackageBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  try {
    const { result } = await runPip(["install", "--upgrade", parsed.data.packageName], "", 120_000);
    res.json({ success: result.exitCode === 0, message: result.exitCode === 0 ? `Upgraded ${parsed.data.packageName}.` : result.stderr || "Package upgrade failed." });
  } catch (error) {
    res.status(500).json({ success: false, message: error instanceof Error ? error.message : "Package upgrade failed." });
  }
});

async function getRequirementsContent(): Promise<string> {
  const { result } = await runPip(["freeze"], "", 20_000);
  if (result.exitCode !== 0) throw new Error(result.stderr || "Could not generate requirements.");
  return result.stdout.trim() ? `${result.stdout.trim()}\n` : "";
}

router.post("/packages/requirements/generate", async (req, res): Promise<void> => {
  const parsed = GenerateRequirementsBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  try {
    const content = await getRequirementsContent();
    const [existing] = await db.select().from(filesTable)
      .where(parsed.data.projectId ? eq(filesTable.projectId, parsed.data.projectId) : isNull(filesTable.projectId));
    const matching = (await db.select().from(filesTable)
      .where(parsed.data.projectId ? eq(filesTable.projectId, parsed.data.projectId) : isNull(filesTable.projectId)))
      .find((file) => file.name === "requirements.txt");
    const file = matching
      ? (await db.update(filesTable).set({ content, updatedAt: new Date() }).where(eq(filesTable.id, matching.id)).returning())[0]
      : (await db.insert(filesTable).values({ projectId: parsed.data.projectId, name: "requirements.txt", content }).returning())[0];
    res.json(file ?? existing);
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : "Could not generate requirements." });
  }
});

router.post("/packages/requirements/install", async (req, res): Promise<void> => {
  const parsed = InstallRequirementsBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  try {
    const files = await db.select().from(filesTable)
      .where(parsed.data.projectId ? eq(filesTable.projectId, parsed.data.projectId) : isNull(filesTable.projectId));
    const requirements = files.find((file) => file.name === "requirements.txt");
    if (!requirements) {
      res.json({ success: false, message: "Create requirements.txt before installing it." });
      return;
    }
    const interpreter = await detectPython();
    const directory = await mkdtemp(join(tmpdir(), "pyde-requirements-"));
    const requirementsPath = join(directory, "requirements.txt");
    await writeFile(requirementsPath, requirements.content, "utf8");
    const { result } = await runPip(["install", "-r", requirementsPath], "", 120_000);
    await rm(directory, { recursive: true, force: true });
    res.json({ success: result.exitCode === 0, message: result.exitCode === 0 ? "Installed requirements.txt." : result.stderr || "Requirements install failed." });
  } catch (error) {
    res.status(500).json({ success: false, message: error instanceof Error ? error.message : "Requirements install failed." });
  }
});

router.post("/terminal", async (req, res): Promise<void> => {
  const parsed = RunTerminalCommandBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const parsedCommand = parseTerminalCommand(parsed.data.command);
  if (!parsedCommand) {
    res.status(400).json({ error: "Only safe Python and pip commands are available in the integrated terminal." });
    return;
  }
  const startedAt = performance.now();
  const result = await runProcess(parsedCommand.executable, parsedCommand.args, "", 20_000);
  res.json({
    stdout: result.stdout,
    stderr: result.stderr,
    exitCode: result.exitCode,
    durationMs: Math.round((performance.now() - startedAt) * 100) / 100,
    command: parsed.data.command,
  });
});

router.post("/gui/preview", async (req, res): Promise<void> => {
  const parsed = PreviewPythonGuiBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const libraries = [...new Set(
    Array.from(parsed.data.code.matchAll(/(?:import|from)\s+([A-Za-z_][\w.]*)/g))
      .map((match) => match[1]?.split(".")[0])
      .filter((name): name is string => Boolean(name && ["tkinter", "PyQt5", "PySide6", "wx"].includes(name))),
  )];
  const detected = libraries.length > 0 || /\b(Tk|mainloop|QApplication|wx\.App)\b/.test(parsed.data.code);
  res.json({
    detected,
    supported: !detected,
    libraries,
    message: detected
      ? "Desktop GUI code was detected. pyDE can run the process, but browser previews cannot open native windows. Use a web UI or capture screenshots externally."
      : "No desktop GUI usage detected.",
  });
});

router.post("/plot/preview", async (req, res): Promise<void> => {
  const parsed = PreviewPythonPlotBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const detected = /\bmatplotlib\b|\bpyplot\b/.test(parsed.data.code);
  if (!detected) {
    res.json({ detected: false, supported: false, imageDataUrl: null, message: "No Matplotlib usage detected." });
    return;
  }
  const directory = await mkdtemp(join(tmpdir(), "pyde-plot-"));
  const scriptPath = join(directory, "plot.py");
  const imagePath = join(directory, "plot.png");
  try {
    const script = `import matplotlib\nmatplotlib.use("Agg")\n${parsed.data.code}\nimport matplotlib.pyplot as _pyde_plt\n_pyde_plt.savefig(${JSON.stringify(imagePath)}, bbox_inches="tight")\n`;
    await writeFile(scriptPath, script, "utf8");
    const { result } = await runPython([scriptPath], "", 20_000);
    if (result.exitCode !== 0) {
      res.json({ detected: true, supported: false, imageDataUrl: null, message: result.stderr || "Matplotlib could not render this plot." });
      return;
    }
    const image = await readFile(imagePath);
    res.json({ detected: true, supported: true, imageDataUrl: `data:image/png;base64,${image.toString("base64")}`, message: "Plot rendered successfully." });
  } catch (error) {
    res.json({ detected: true, supported: false, imageDataUrl: null, message: error instanceof Error ? error.message : "Matplotlib preview failed." });
  } finally {
    await rm(directory, { recursive: true, force: true });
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