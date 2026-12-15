import { access } from "node:fs/promises";
import type { spawn } from "node:child_process";
import { killSandboxed, spawnSandboxed } from "./sandbox";
import path from "node:path";

export type ProcessResult = {
  stdout: string;
  stderr: string;
  exitCode: number;
};

const workspaceRoots = Array.from(new Set([
  process.env.REPL_HOME,
  process.cwd(),
  path.resolve(process.cwd(), ".."),
  path.resolve(process.cwd(), "../.."),
].filter((root): root is string => Boolean(root))));

const candidates = [
  ...workspaceRoots.flatMap((root) => [
    `${root}/.pythonlibs/bin/python`,
    `${root}/.venv/bin/python`,
    // Windows virtualenv layout
    `${root}/.venv/Scripts/python.exe`,
  ]),
  "python3",
  "python",
];

let cachedInterpreter: string | undefined;
const activeProcesses = new Map<string, ReturnType<typeof spawn>>();

export async function detectPython(): Promise<string> {
  if (cachedInterpreter) return cachedInterpreter;
  for (const candidate of candidates) {
    if (candidate.includes("/")) {
      try {
        await access(candidate);
        cachedInterpreter = candidate;
        return candidate;
      } catch {
        continue;
      }
    }
    try {
      const result = await runProcess(candidate, ["--version"], "", 2_000);
      if (result.exitCode === 0) {
        cachedInterpreter = candidate;
        return candidate;
      }
    } catch {
      continue;
    }
  }
  throw new Error("No Python interpreter was found on this server.");
}

export async function runProcess(
  command: string,
  args: string[],
  input: string,
  timeoutMs: number,
  runId?: string,
  extraEnv?: Record<string, string>,
): Promise<ProcessResult> {
  return new Promise((resolve, reject) => {
    const child = spawnSandboxed(command, args, extraEnv);
    if (runId) activeProcesses.set(runId, child);
    let stdout = "";
    let stderr = "";
    let settled = false;
    const timer = setTimeout(() => {
      killSandboxed(child, "SIGKILL");
      if (runId) activeProcesses.delete(runId);
      if (!settled) {
        settled = true;
        resolve({ stdout, stderr: `${stderr}\nProcess timed out.`, exitCode: 124 });
      }
    }, timeoutMs);

    child.stdout.on("data", (chunk: Buffer) => {
      stdout += chunk.toString();
    });
    child.stderr.on("data", (chunk: Buffer) => {
      stderr += chunk.toString();
    });
    child.on("error", (error) => {
      clearTimeout(timer);
      if (!settled) {
        settled = true;
        if (runId) activeProcesses.delete(runId);
        reject(error);
      }
    });
    child.on("close", (code) => {
      clearTimeout(timer);
      if (!settled) {
        settled = true;
        if (runId) activeProcesses.delete(runId);
        resolve({ stdout, stderr, exitCode: code ?? 1 });
      }
    });
    child.stdin.write(input);
    child.stdin.end();
  });
}

export async function runPython(
  args: string[],
  input = "",
  timeoutMs = 8_000,
  runId?: string,
  extraEnv?: Record<string, string>,
): Promise<{ result: ProcessResult; interpreter: string }> {
  const interpreter = await detectPython();
  return { result: await runProcess(interpreter, args, input, timeoutMs, runId, extraEnv), interpreter };
}

let uvAvailable: boolean | undefined;
async function hasUv(): Promise<boolean> {
  if (uvAvailable !== undefined) return uvAvailable;
  try {
    uvAvailable = (await runProcess("uv", ["--version"], "", 5_000)).exitCode === 0;
  } catch {
    uvAvailable = false;
  }
  return uvAvailable;
}

export async function runPip(
  args: string[],
  input = "",
  timeoutMs = 120_000,
): Promise<{ result: ProcessResult; interpreter: string }> {
  const interpreter = await detectPython();
  if (await hasUv()) {
    return {
      result: await runProcess("uv", ["pip", ...args, "--python", interpreter], input, timeoutMs),
      interpreter,
    };
  }
  // Fallback when uv is not installed (e.g. local Windows setup): use the interpreter's pip.
  const pipArgs = args[0] === "uninstall" && !args.includes("-y") ? [...args, "-y"] : args;
  return {
    result: await runProcess(interpreter, ["-m", "pip", ...pipArgs], input, timeoutMs),
    interpreter,
  };
}

export function stopProcess(runId: string): boolean {
  const child = activeProcesses.get(runId);
  if (!child) return false;
  killSandboxed(child, "SIGTERM");
  activeProcesses.delete(runId);
  return true;
}

const allowedTerminalCommands = new Set(["python", "python3", "pip", "pip3"]);

export function parseTerminalCommand(command: string): { executable: string; args: string[] } | null {
  const tokens = command.trim().match(/"[^"]*"|'[^']*'|[^\s]+/g)?.map((token) => token.replace(/^['"]|['"]$/g, "")) ?? [];
  if (!tokens.length) return null;
  const executable = tokens.shift()!;
  if (!allowedTerminalCommands.has(executable)) return null;
  const args = tokens;
  if (args.includes("--help") || args.includes("-h") || args.includes("--version") || args[0] === "list" || args[0] === "show") {
    return { executable, args };
  }
  if (executable.startsWith("pip") && ["install", "uninstall", "list", "freeze", "show"].includes(args[0] ?? "")) {
    return { executable, args };
  }
  if (executable.startsWith("python") && (args[0] === "--version" || args[0] === "-c")) {
    return { executable, args };
  }
  return null;
}