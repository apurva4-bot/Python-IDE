import { access } from "node:fs/promises";
import { spawn } from "node:child_process";
import { promisify } from "node:util";

const execFile = promisify(spawn);

export type ProcessResult = {
  stdout: string;
  stderr: string;
  exitCode: number;
};

const candidates = [
  `${process.cwd()}/.venv/bin/python`,
  "python3",
  "python",
];

let cachedInterpreter: string | undefined;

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
): Promise<ProcessResult> {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      cwd: process.cwd(),
      stdio: ["pipe", "pipe", "pipe"],
      shell: false,
    });
    let stdout = "";
    let stderr = "";
    let settled = false;
    const timer = setTimeout(() => {
      child.kill("SIGKILL");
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
        reject(error);
      }
    });
    child.on("close", (code) => {
      clearTimeout(timer);
      if (!settled) {
        settled = true;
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
): Promise<{ result: ProcessResult; interpreter: string }> {
  const interpreter = await detectPython();
  return { result: await runProcess(interpreter, args, input, timeoutMs), interpreter };
}