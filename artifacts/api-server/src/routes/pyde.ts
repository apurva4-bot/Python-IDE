import express, { Router, type IRouter, type Request } from "express";
import { and, asc, desc, eq, isNull, or, sql } from "drizzle-orm";
import { db, filesTable, noteAttachmentsTable, noteFilesTable, notesTable, practiceAttemptsTable, projectsTable, screenTimeTable, snippetsTable } from "@workspace/db";
import {
  CreateNoteAttachmentBody,
  CreateNoteAttachmentParams,
  CreateNoteItemBody,
  CreateNoteItemResponse,
  DeleteNoteAttachmentParams,
  DeleteNoteItemParams,
  CreateFileBody,
  CreateProjectBody,
  CreateSnippetBody,
  DeleteFileParams,
  DeleteProjectParams,
  DeleteSnippetParams,
  ExecutePythonBody,
  GenerateRequirementsBody,
  FormatPythonBody,
  ListNoteAttachmentsParams,
  ListNoteItemsResponse,
  InstallPackageBody,
  InstallRequirementsBody,
  LintPythonBody,
  ListFilesQueryParams,
  ListSnippetsQueryParams,
  PreviewPythonGuiBody,
  PreviewPythonPlotBody,
  RunTerminalCommandBody,
  StopPythonExecutionBody,
  UpdateNoteItemBody,
  UpdateNoteItemParams,
  UpdateFileBody,
  UpdateFileParams,
  UpdateNotesBody,
  RequestNoteAttachmentUploadBody,
  RequestNoteAttachmentUploadParams,
  UpgradePackageBody,
} from "@workspace/api-zod";
import { detectPython, parseTerminalCommand, runPip, runProcess, runPython, stopProcess } from "../lib/python";
import {
  createDatabaseUploadUrl, createNoteUploadUrl, deleteNoteObject, getDatabaseFile, getNoteObjectFile,
  hasDatabaseSpaceFor, isAllowedAttachmentType, MAX_ATTACHMENT_BYTES, normalizeMimeType, usesDatabaseStorage,
} from "../lib/note-storage";

import { clerkConfigured as signInRequired, currentOwner, currentUserId, guestOwner, visibleTo } from "../lib/accounts";
import { giveToSandbox, readSandboxFile } from "../lib/sandbox";
import { writeFile, mkdtemp, rm, mkdir, readdir, stat } from "node:fs/promises";
import { tmpdir } from "node:os";
import { delimiter, join } from "node:path";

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

// Matplotlib backend that saves each figure into the run's own folder when plt.show() is called.
const plotBackend = `import atexit, os
from matplotlib import _pylab_helpers as helpers
from matplotlib.backend_bases import FigureManagerBase as FigureManager
from matplotlib.backends.backend_agg import FigureCanvasAgg as FigureCanvas
_count = 0
def show(*args, block=None, **kwargs):
    global _count
    for manager in helpers.Gcf.get_all_fig_managers():
        if _count < ${maxPreviewImages} and manager.canvas.figure.axes:
            _count += 1
            manager.canvas.figure.savefig(os.path.join(os.environ["PYDE_PLOT_DIR"], f"plot {_count}.png"), dpi=130, bbox_inches="tight")
    if block is not False:
        helpers.Gcf.destroy_all()
atexit.register(show)
`;

async function readPlots(directory: string) {
  const images = [];
  for (let index = 1; index <= maxPreviewImages; index += 1) {
    const name = `plot ${index}.png`;
    const size = await stat(join(directory, name)).then((info) => info.size, () => 0);
    if (!size) break;
    if (size > maxPreviewImageBytes) continue;
    const contents = await readSandboxFile(join(directory, name), directory);
    images.push({ name, mimeType: "image/png", dataUrl: `data:image/png;base64,${contents.toString("base64")}`, sizeBytes: size });
  }
  return images;
}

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
    const contents = await readSandboxFile(image.absolutePath, workspaceOutputDir);
    images.push({
      name: image.name,
      mimeType: image.mimeType,
      dataUrl: `data:${image.mimeType};base64,${contents.toString("base64")}`,
      sizeBytes: fileStats.size,
    });
  }
  return images;
}

// Everything saved needs an owner: a logged-in user, or a guest browser's own key.
router.use(["/projects", "/files", "/notes", "/snippets"], (req, res, next) => {
  if (req.method === "GET" || currentOwner(req)) { next(); return; }
  res.status(401).json({ error: "Please refresh the page, then try again." });
});

// Work saved before guest work became private had no owner. Whoever opens the site first
// (normally the person who made it) can move it into their own space, once.
router.get("/legacy", async (req, res): Promise<void> => {
  if (!currentOwner(req)) { res.json({ projects: [], notes: 0, files: 0 }); return; }
  const projects = await db.select({ id: projectsTable.id, name: projectsTable.name }).from(projectsTable).where(isNull(projectsTable.ownerId));
  const notes = await db.select({ id: notesTable.id }).from(notesTable).where(isNull(notesTable.ownerId));
  const files = await db.select({ id: filesTable.id }).from(filesTable).where(and(isNull(filesTable.ownerId), isNull(filesTable.projectId)));
  res.json({ projects, notes: notes.length, files: files.length });
});

router.post("/legacy/claim", async (req, res): Promise<void> => {
  const owner = currentOwner(req);
  if (!owner) { res.status(401).json({ error: "Please refresh the page, then try again." }); return; }
  const moved = await db.transaction(async (tx) => {
    const projects = await tx.update(projectsTable).set({ ownerId: owner }).where(isNull(projectsTable.ownerId)).returning({ id: projectsTable.id });
    const files = await tx.update(filesTable).set({ ownerId: owner }).where(isNull(filesTable.ownerId)).returning({ id: filesTable.id });
    const notes = await tx.update(notesTable).set({ ownerId: owner }).where(isNull(notesTable.ownerId)).returning({ id: notesTable.id });
    await tx.update(snippetsTable).set({ ownerId: owner }).where(and(isNull(snippetsTable.ownerId), eq(snippetsTable.isCustom, true)));
    return { projects: projects.length, files: files.length, notes: notes.length };
  });
  res.json(moved);
});

// Right after logging in, what this browser saved as a guest moves into the account.
router.post("/guest/merge", async (req, res): Promise<void> => {
  const userId = currentUserId(req);
  const guest = guestOwner(req);
  if (!userId || !guest) { res.json({ moved: 0 }); return; }
  const moved = await db.transaction(async (tx) => {
    const counts = await Promise.all([
      tx.update(projectsTable).set({ ownerId: userId }).where(eq(projectsTable.ownerId, guest)).returning({ id: projectsTable.id }),
      tx.update(filesTable).set({ ownerId: userId }).where(eq(filesTable.ownerId, guest)).returning({ id: filesTable.id }),
      tx.update(notesTable).set({ ownerId: userId }).where(eq(notesTable.ownerId, guest)).returning({ id: notesTable.id }),
      tx.update(snippetsTable).set({ ownerId: userId }).where(eq(snippetsTable.ownerId, guest)).returning({ id: snippetsTable.id }),
      tx.update(practiceAttemptsTable).set({ ownerId: userId }).where(eq(practiceAttemptsTable.ownerId, guest)).returning({ id: practiceAttemptsTable.id }),
    ]);
    // Screen time adds up: a guest's day in a folder joins the same day in the account.
    const time = await tx.execute(sql`insert into ${screenTimeTable} (owner_id, project_id, day, seconds)
      select ${userId}, project_id, day, seconds from ${screenTimeTable} where owner_id = ${guest}
      on conflict (owner_id, project_id, day) do update set seconds = least(${screenTimeTable}.seconds + excluded.seconds, 86400)`);
    await tx.delete(screenTimeTable).where(eq(screenTimeTable.ownerId, guest));
    return counts.reduce((sum, rows) => sum + rows.length, 0) + (time.rowCount ?? 0);
  });
  res.json({ moved });
});

router.get("/projects", async (req, res): Promise<void> => {
  const projects = await db.select().from(projectsTable).where(visibleTo(req, projectsTable.ownerId)).orderBy(desc(projectsTable.createdAt));
  res.json(projects);
});

router.post("/projects", async (req, res): Promise<void> => {
  const parsed = CreateProjectBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [project] = await db.insert(projectsTable).values({ ...parsed.data, ownerId: currentOwner(req) }).returning();
  res.status(201).json(project);
});

// Rename a project (a folder of files).
router.patch("/projects/:id", async (req, res): Promise<void> => {
  const params = DeleteProjectParams.safeParse(req.params);
  const name = typeof req.body?.name === "string" ? req.body.name.trim() : "";
  if (!params.success || !name || name.length > 80) {
    res.status(400).json({ error: "Give the folder a name of up to 80 characters." });
    return;
  }
  const [project] = await db.update(projectsTable).set({ name })
    .where(and(eq(projectsTable.id, params.data.id), visibleTo(req, projectsTable.ownerId))).returning();
  if (!project) {
    res.status(404).json({ error: "Project not found" });
    return;
  }
  res.json(project);
});

router.delete("/projects/:id", async (req, res): Promise<void> => {
  const parsed = DeleteProjectParams.safeParse(req.params);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [project] = await db.select().from(projectsTable)
    .where(and(eq(projectsTable.id, parsed.data.id), visibleTo(req, projectsTable.ownerId)));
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
    ? await db.select().from(filesTable).where(and(eq(filesTable.projectId, parsed.data.projectId), visibleTo(req, filesTable.ownerId))).orderBy(asc(filesTable.name))
    : await db.select().from(filesTable).where(and(isNull(filesTable.projectId), visibleTo(req, filesTable.ownerId))).orderBy(asc(filesTable.name));
  res.json(files);
});

router.post("/files", async (req, res): Promise<void> => {
  const parsed = CreateFileBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  // A file belongs to whoever owns its project.
  let ownerId = currentOwner(req);
  if (parsed.data.projectId) {
    const [project] = await db.select().from(projectsTable)
      .where(and(eq(projectsTable.id, parsed.data.projectId), visibleTo(req, projectsTable.ownerId)));
    if (!project) {
      res.status(404).json({ error: "Project not found" });
      return;
    }
    ownerId = project.ownerId;
  }
  const [file] = await db.insert(filesTable).values({ ...parsed.data, ownerId }).returning();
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
  const [file] = await db.update(filesTable).set({ ...body.data, updatedAt: new Date() }).where(and(eq(filesTable.id, params.data.id), visibleTo(req, filesTable.ownerId))).returning();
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
  const [file] = await db.delete(filesTable).where(and(eq(filesTable.id, parsed.data.id), visibleTo(req, filesTable.ownerId))).returning();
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
  const plotDirectory = await mkdtemp(join(tmpdir(), "pyde-run-"));
  try {
    const backendPath = join(plotDirectory, "pyde_backend.py");
    await writeFile(backendPath, plotBackend, "utf8");
    await giveToSandbox(plotDirectory, backendPath);
    const imagesBefore = await snapshotWorkspaceImages();
    const { result, interpreter } = await runPython(["-c", parsed.data.code], parsed.data.stdin ?? "", 30_000, parsed.data.runId, {
      MPLBACKEND: "module://pyde_backend",
      PYDE_PLOT_DIR: plotDirectory,
      PYTHONPATH: [plotDirectory, process.env.PYTHONPATH].filter(Boolean).join(delimiter),
    });
    const imagesAfter = await snapshotWorkspaceImages();
    res.json({
      stdout: result.stdout,
      stderr: result.stderr,
      durationMs: Math.round((performance.now() - startedAt) * 100) / 100,
      exitCode: result.exitCode,
      interpreter,
      runId: parsed.data.runId ?? null,
      images: [...await readPlots(plotDirectory), ...await encodeNewImages(imagesBefore, imagesAfter)],
    });
  } catch (error) {
    req.log.error({ err: error }, "Python execution failed");
    res.status(500).json({ error: error instanceof Error ? error.message : "Python execution failed" });
  } finally {
    await rm(plotDirectory, { recursive: true, force: true }).catch(() => {});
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
    if (result.exitCode === 0) {
      res.json({ code: result.stdout, formatter: "black" });
      return;
    }
    const fallback = await runPython(["-m", "autopep8", "-"], parsed.data.code, 10_000);
    if (fallback.result.exitCode === 0) {
      res.json({ code: fallback.result.stdout, formatter: "autopep8" });
      return;
    }
    req.log.error({
      blackExitCode: result.exitCode,
      autopep8ExitCode: fallback.result.exitCode,
      blackError: result.stderr,
      autopep8Error: fallback.result.stderr,
    }, "Python formatters failed");
    res.status(503).json({ error: "Neither Black nor autopep8 could format this code." });
    return;
  } catch (error) {
    req.log.error({ err: error }, "Python formatter unavailable");
    res.status(503).json({ error: "Python formatter is not available in the project runtime." });
    return;
  }
});

router.post("/lint", async (req, res): Promise<void> => {
  const parsed = LintPythonBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  try {
    const linter = "import io, json, sys\nfrom pyflakes.api import check\nfrom pyflakes.reporter import Reporter\nmessages, errors = io.StringIO(), io.StringIO()\ncheck(sys.stdin.read(), 'stdin', Reporter(messages, errors))\nprint(json.dumps({'messages': messages.getvalue().splitlines(), 'errors': errors.getvalue().splitlines()}))";
    const { result } = await runPython(["-c", linter], parsed.data.code, 10_000);
    if (result.exitCode !== 0) throw new Error(result.stderr || "pyflakes could not inspect this code.");
    const output = JSON.parse(result.stdout) as { messages: string[]; errors: string[] };
    const issues = [...output.messages, ...output.errors].filter((line) => /:\d+:\d+:/.test(line)).map((line) => {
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
    req.log.error({ err: error }, "Python linter unavailable");
    res.status(503).json({ error: "pyflakes is not available in the project runtime." });
  }
});

// Installing or removing packages changes the one Python every visitor shares, so it is off
// unless the person running the server turns it on (ALLOW_PACKAGE_CHANGES=1, e.g. on your own PC).
const packageChangesAllowed = process.env.ALLOW_PACKAGE_CHANGES === "1";
const PACKAGES_LOCKED = "Server packages are fixed on this site. Run code in your browser to add any package.";
router.use(["/packages/install", "/packages/uninstall", "/packages/upgrade", "/packages/requirements"], (_req, res, next) => {
  if (packageChangesAllowed) { next(); return; }
  res.status(403).json({ success: false, error: PACKAGES_LOCKED, message: PACKAGES_LOCKED });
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
    await giveToSandbox(directory, requirementsPath);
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
  if (parsedCommand?.executable.startsWith("pip") && ["install", "uninstall"].includes(parsedCommand.args[0] ?? "") && !packageChangesAllowed) {
    res.status(403).json({ error: PACKAGES_LOCKED });
    return;
  }
  if (!parsedCommand) {
    res.status(400).json({ error: "Only safe Python and pip commands are available in the integrated terminal." });
    return;
  }
  const startedAt = performance.now();
  // Run against the same interpreter the IDE uses (e.g. the project .venv), not whatever is on PATH.
  const interpreter = await detectPython();
  const [command, args] = parsedCommand.executable.startsWith("pip")
    ? [interpreter, ["-m", "pip", ...parsedCommand.args]]
    : [interpreter, parsedCommand.args];
  const result = await runProcess(command, args, "", 20_000);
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
    await giveToSandbox(directory, scriptPath);
    const { result } = await runPython([scriptPath], "", 20_000);
    if (result.exitCode !== 0) {
      res.json({ detected: true, supported: false, imageDataUrl: null, message: result.stderr || "Matplotlib could not render this plot." });
      return;
    }
    const image = await readSandboxFile(imagePath, directory);
    res.json({ detected: true, supported: true, imageDataUrl: `data:image/png;base64,${image.toString("base64")}`, message: "Plot rendered successfully." });
  } catch (error) {
    res.json({ detected: true, supported: false, imageDataUrl: null, message: error instanceof Error ? error.message : "Matplotlib preview failed." });
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

router.get("/notes", async (req, res): Promise<void> => {
  const [note] = await db.select().from(notesTable).where(visibleTo(req, notesTable.ownerId)).orderBy(desc(notesTable.updatedAt)).limit(1);
  res.json(note ?? { id: "00000000-0000-0000-0000-000000000000", content: "", updatedAt: new Date() });
});

router.get("/notes/items", async (req, res): Promise<void> => {
  const notes = await db.select().from(notesTable).where(visibleTo(req, notesTable.ownerId)).orderBy(desc(notesTable.updatedAt));
  res.json(ListNoteItemsResponse.parse(notes));
});

router.post("/notes/items", async (req, res): Promise<void> => {
  const parsed = CreateNoteItemBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [note] = await db.insert(notesTable).values({ ...parsed.data, ownerId: currentOwner(req) }).returning();
  res.status(201).json(CreateNoteItemResponse.parse(note));
});

router.patch("/notes/items/:id", async (req, res): Promise<void> => {
  const params = UpdateNoteItemParams.safeParse(req.params);
  const parsed = UpdateNoteItemBody.safeParse(req.body);
  if (!params.success || !parsed.success || !Object.keys(parsed.success ? parsed.data : {}).length) {
    res.status(400).json({ error: "Provide a valid note id and at least one field to update." });
    return;
  }
  const [note] = await db.update(notesTable)
    .set({ ...parsed.data, updatedAt: new Date() })
    .where(and(eq(notesTable.id, params.data.id), visibleTo(req, notesTable.ownerId)))
    .returning();
  if (!note) {
    res.status(404).json({ error: "Note not found." });
    return;
  }
  res.json(CreateNoteItemResponse.parse(note));
});

router.delete("/notes/items/:id", async (req, res): Promise<void> => {
  const parsed = DeleteNoteItemParams.safeParse(req.params);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [note] = await db.select().from(notesTable).where(and(eq(notesTable.id, parsed.data.id), visibleTo(req, notesTable.ownerId)));
  if (!note) {
    res.status(404).json({ error: "Note not found." });
    return;
  }
  const attachments = await db.select().from(noteAttachmentsTable).where(eq(noteAttachmentsTable.noteId, note.id));
  for (const attachment of attachments) {
    if (attachment.objectPath) {
      try {
        await deleteNoteObject(attachment.objectPath);
      } catch (error) {
        req.log.warn({ err: error, attachmentId: attachment.id }, "Could not remove stored note attachment");
      }
    }
  }
  await db.delete(notesTable).where(eq(notesTable.id, note.id));
  res.sendStatus(204);
});

router.get("/notes/items/:noteId/attachments", async (req, res): Promise<void> => {
  const parsed = ListNoteAttachmentsParams.safeParse(req.params);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [note] = await db.select().from(notesTable).where(and(eq(notesTable.id, parsed.data.noteId), visibleTo(req, notesTable.ownerId)));
  if (!note) {
    res.status(404).json({ error: "Note not found." });
    return;
  }
  const userId = currentUserId(req);
  const attachments = await db.select().from(noteAttachmentsTable)
    .where(eq(noteAttachmentsTable.noteId, note.id))
    .orderBy(desc(noteAttachmentsTable.createdAt));
  res.json(attachments.filter((attachment) => !attachment.ownerId || attachment.ownerId === userId));
});

router.post("/notes/items/:noteId/attachments/upload-url", async (req, res): Promise<void> => {
  const params = RequestNoteAttachmentUploadParams.safeParse(req.params);
  const parsed = RequestNoteAttachmentUploadBody.safeParse(req.body);
  if (!params.success || !parsed.success) {
    res.status(400).json({ error: "Invalid note id or attachment upload details." });
    return;
  }
  const userId = currentUserId(req);
  if (signInRequired && !userId) {
    res.status(401).json({ error: "Sign in to upload note attachments." });
    return;
  }
  if (!Number.isInteger(parsed.data.size) || parsed.data.size > 25 * 1024 * 1024) {
    res.status(400).json({ error: "Attachments must be no larger than 25 MB." });
    return;
  }
  const contentType = normalizeMimeType(parsed.data.contentType);
  if (!isAllowedAttachmentType(contentType)) {
    res.status(415).json({ error: "Choose a JPEG, PNG, WebP, PDF, Word document, or audio file." });
    return;
  }
  const [note] = await db.select({ id: notesTable.id }).from(notesTable)
    .where(and(eq(notesTable.id, params.data.noteId), visibleTo(req, notesTable.ownerId)));
  if (!note) {
    res.status(404).json({ error: "Note not found." });
    return;
  }
  try {
    if (usesDatabaseStorage) {
      if (!await hasDatabaseSpaceFor(parsed.data.size)) {
        res.status(507).json({ error: "Attachment storage is full. Remove some files first." });
        return;
      }
      res.json(createDatabaseUploadUrl(note.id));
      return;
    }
    res.json(await createNoteUploadUrl());
  } catch (error) {
    req.log.error({ err: error }, "Could not create private note attachment upload URL");
    res.status(503).json({ error: "Note attachment storage is unavailable." });
  }
});

router.put("/notes/items/:noteId/attachments/upload/:attachmentId",
  (_req, res, next) => {
    if (usesDatabaseStorage) next();
    else res.sendStatus(404);
  },
  express.raw({ type: () => true, limit: MAX_ATTACHMENT_BYTES }),
  async (req, res): Promise<void> => {
    const params = DeleteNoteAttachmentParams.safeParse(req.params);
    const uuid = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
    if (!params.success || !uuid.test(params.data.noteId) || !uuid.test(params.data.attachmentId)
      || !Buffer.isBuffer(req.body) || !req.body.length) {
      res.status(400).json({ error: "Invalid file upload." });
      return;
    }
    const mimeType = normalizeMimeType(req.headers["content-type"] ?? "");
    if (!isAllowedAttachmentType(mimeType)) {
      res.status(415).json({ error: "This file type is not supported." });
      return;
    }
    const [note] = await db.select({ id: notesTable.id }).from(notesTable)
      .where(and(eq(notesTable.id, params.data.noteId), visibleTo(req, notesTable.ownerId)));
    if (!note) {
      res.status(404).json({ error: "Note not found." });
      return;
    }
    if (!await hasDatabaseSpaceFor(req.body.length)) {
      res.status(507).json({ error: "Attachment storage is full. Remove some files first." });
      return;
    }
    const saved = await db.insert(noteFilesTable).values({
      id: params.data.attachmentId, noteId: note.id, mimeType, sizeBytes: req.body.length, content: req.body,
    }).onConflictDoNothing().returning({ id: noteFilesTable.id });
    res.sendStatus(saved.length ? 200 : 409);
  });

router.post("/notes/items/:noteId/attachments", async (req, res): Promise<void> => {
  const params = CreateNoteAttachmentParams.safeParse(req.params);
  const parsed = CreateNoteAttachmentBody.safeParse(req.body);
  if (!params.success || !parsed.success) {
    res.status(400).json({ error: "Invalid attachment details." });
    return;
  }
  const [note] = await db.select({ id: notesTable.id }).from(notesTable)
    .where(and(eq(notesTable.id, params.data.noteId), visibleTo(req, notesTable.ownerId)));
  if (!note) {
    res.status(404).json({ error: "Note not found." });
    return;
  }
  const input = parsed.data;
  if (Number.isInteger(input.sizeBytes) === false || input.sizeBytes < 0
    || Boolean(input.objectPath) === Boolean(input.externalUrl)) {
    res.status(400).json({ error: "Choose either one uploaded file or one external URL." });
    return;
  }
  const userId = currentUserId(req);
  if (signInRequired && input.objectPath && !userId) {
    res.status(401).json({ error: "Sign in to save uploaded attachments." });
    return;
  }
  if (input.externalUrl) {
    try {
      const external = new URL(input.externalUrl);
      if (!["http:", "https:"].includes(external.protocol)) throw new Error("Unsupported URL protocol");
    } catch {
      res.status(400).json({ error: "Enter a valid http or https link." });
      return;
    }
  }
  if (input.objectPath && usesDatabaseStorage) {
    const file = await getDatabaseFile(input.objectPath, note.id);
    if (!file || file.sizeBytes !== input.sizeBytes || file.mimeType !== normalizeMimeType(input.mimeType)) {
      res.status(400).json({ error: "Uploaded file did not match the attachment details." });
      return;
    }
  } else if (input.objectPath) {
    try {
      const file = await getNoteObjectFile(input.objectPath);
      const [metadata] = await file.getMetadata();
      const storedSize = Number(metadata.size ?? -1);
      const storedType = metadata.contentType?.split(";")[0].trim().toLowerCase();
      if (storedSize !== input.sizeBytes || storedSize > 25 * 1024 * 1024
        || (storedType && storedType !== input.mimeType.toLowerCase())) {
        await deleteNoteObject(input.objectPath);
        res.status(400).json({ error: "Uploaded file size or type did not match the attachment details." });
        return;
      }
    } catch {
      res.status(400).json({ error: "Uploaded file could not be found in private storage." });
      return;
    }
  }
  const [attachment] = await db.insert(noteAttachmentsTable).values({
    noteId: note.id,
    ownerId: signInRequired && input.objectPath ? userId : null, // otherwise access follows the note
    name: input.name,
    mimeType: input.mimeType,
    sizeBytes: input.sizeBytes,
    objectPath: input.objectPath,
    externalUrl: input.externalUrl,
  }).returning();
  res.status(201).json(attachment);
});

router.get("/notes/items/:noteId/attachments/:attachmentId/file", async (req, res): Promise<void> => {
  const parsed = DeleteNoteAttachmentParams.safeParse(req.params);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const userId = currentUserId(req);
  if (signInRequired && !userId) {
    res.status(401).json({ error: "Sign in to view this uploaded file." });
    return;
  }
  const [attachment] = await db.select().from(noteAttachmentsTable)
    .where(eq(noteAttachmentsTable.id, parsed.data.attachmentId));
  if (!attachment || attachment.noteId !== parsed.data.noteId
    || (attachment.ownerId && attachment.ownerId !== userId) || !attachment.objectPath) {
    res.status(404).json({ error: "Attachment not found." });
    return;
  }
  const disposition = `${req.query.download ? "attachment" : "inline"}; filename*=UTF-8''${encodeURIComponent(attachment.name)}`;
  if (usesDatabaseStorage) {
    const file = await getDatabaseFile(attachment.objectPath, attachment.noteId);
    if (!file) {
      res.status(404).json({ error: "Attachment file not found." });
      return;
    }
    res.setHeader("Content-Type", file.mimeType);
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Content-Disposition", disposition);
    res.end(file.content);
    return;
  }
  try {
    const file = await getNoteObjectFile(attachment.objectPath);
    const [metadata] = await file.getMetadata();
    res.setHeader("Content-Type", metadata.contentType || attachment.mimeType);
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Content-Length", String(metadata.size || attachment.sizeBytes));
    res.setHeader("Content-Disposition", disposition);
    file.createReadStream().on("error", (error) => {
      req.log.error({ err: error, attachmentId: attachment.id }, "Note attachment stream failed");
      if (!res.headersSent) res.status(500);
      res.end();
    }).pipe(res);
  } catch (error) {
    req.log.warn({ err: error, attachmentId: attachment.id }, "Note attachment was not found in storage");
    res.status(404).json({ error: "Attachment file not found." });
  }
});

router.delete("/notes/items/:noteId/attachments/:attachmentId", async (req, res): Promise<void> => {
  const parsed = DeleteNoteAttachmentParams.safeParse(req.params);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [note] = await db.select({ id: notesTable.id }).from(notesTable)
    .where(and(eq(notesTable.id, parsed.data.noteId), visibleTo(req, notesTable.ownerId)));
  if (!note) {
    res.status(404).json({ error: "Note not found." });
    return;
  }
  const [attachment] = await db.select().from(noteAttachmentsTable)
    .where(eq(noteAttachmentsTable.id, parsed.data.attachmentId));
  if (!attachment || attachment.noteId !== parsed.data.noteId) {
    res.status(404).json({ error: "Attachment not found." });
    return;
  }
  const userId = currentUserId(req);
  if (attachment.ownerId && attachment.ownerId !== userId) {
    res.status(403).json({ error: "You cannot remove another user's attachment." });
    return;
  }
  if (attachment.objectPath) {
    try {
      await deleteNoteObject(attachment.objectPath);
    } catch (error) {
      req.log.warn({ err: error, attachmentId: attachment.id }, "Could not remove stored note attachment");
    }
  }
  await db.delete(noteAttachmentsTable).where(eq(noteAttachmentsTable.id, attachment.id));
  res.sendStatus(204);
});

router.put("/notes", async (req, res): Promise<void> => {
  const parsed = UpdateNotesBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [existing] = await db.select().from(notesTable).where(visibleTo(req, notesTable.ownerId)).limit(1);
  const [note] = existing
    ? await db.update(notesTable).set({ content: parsed.data.content, updatedAt: new Date() }).where(eq(notesTable.id, existing.id)).returning()
    : await db.insert(notesTable).values({ ...parsed.data, ownerId: currentOwner(req) }).returning();
  res.json(note);
});

// Built-in snippets (no owner, not custom) are shared; custom ones belong to whoever saved them.
const snippetsVisible = (req: Request) => or(and(isNull(snippetsTable.ownerId), eq(snippetsTable.isCustom, false)), visibleTo(req, snippetsTable.ownerId));

router.get("/snippets", async (req, res): Promise<void> => {
  const parsed = ListSnippetsQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const snippets = parsed.data.category
    ? await db.select().from(snippetsTable).where(and(eq(snippetsTable.category, parsed.data.category), snippetsVisible(req))).orderBy(asc(snippetsTable.title))
    : await db.select().from(snippetsTable).where(snippetsVisible(req)).orderBy(asc(snippetsTable.category), asc(snippetsTable.title));
  res.json(snippets);
});

router.post("/snippets", async (req, res): Promise<void> => {
  const parsed = CreateSnippetBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [snippet] = await db.insert(snippetsTable).values({ ...parsed.data, isCustom: true, ownerId: currentOwner(req) }).returning();
  res.status(201).json(snippet);
});

router.delete("/snippets/:id", async (req, res): Promise<void> => {
  const parsed = DeleteSnippetParams.safeParse(req.params);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [snippet] = await db.delete(snippetsTable).where(and(eq(snippetsTable.id, parsed.data.id), visibleTo(req, snippetsTable.ownerId))).returning();
  if (!snippet) {
    res.status(404).json({ error: "Snippet not found" });
    return;
  }
  res.sendStatus(204);
});

export default router;