import { spawn, type ChildProcess } from "node:child_process";
import { chown, open, realpath } from "node:fs/promises";
import { sep } from "node:path";

// Code typed into the IDE must never see the server's secrets. In Docker it runs as a
// separate, unprivileged user (PYDE_SANDBOX_UID), and everywhere with a trimmed environment.
const sandboxUid = process.env.PYDE_SANDBOX_UID ? Number(process.env.PYDE_SANDBOX_UID) : undefined;

const passThrough = [
  "PATH", "HOME", "LANG", "LC_ALL", "TZ", "TMPDIR", "TEMP", "TMP", "LD_LIBRARY_PATH", "PYTHONPATH", "REPLIT_PYTHONPATH",
  "SYSTEMROOT", "SYSTEMDRIVE", "WINDIR", "COMSPEC", "PATHEXT", "USERPROFILE", "APPDATA", "LOCALAPPDATA",
];

export function spawnSandboxed(command: string, args: string[], extraEnv: Record<string, string> = {}) {
  const env: NodeJS.ProcessEnv = {};
  for (const name of passThrough) if (process.env[name] !== undefined) env[name] = process.env[name];
  if (sandboxUid !== undefined) env.HOME = process.env.PYDE_SANDBOX_HOME ?? "/tmp";
  Object.assign(env, extraEnv);
  return spawn(command, args, {
    cwd: process.cwd(),
    stdio: ["pipe", "pipe", "pipe"],
    shell: false,
    env,
    ...(sandboxUid !== undefined ? { uid: sandboxUid, gid: sandboxUid, detached: true } : {}),
  });
}

export function killSandboxed(child: ChildProcess, signal: "SIGKILL" | "SIGTERM"): void {
  if (sandboxUid === undefined || !child.pid) {
    child.kill(signal);
    return;
  }
  // The container may lack permission to signal another user's process, so signal as that user.
  spawn("/bin/sh", ["-c", `kill -${signal.slice(3)} -${child.pid}`], {
    uid: sandboxUid, gid: sandboxUid, stdio: "ignore", env: {},
  }).on("error", () => child.kill(signal));
}

/** Hand a temporary file or folder to the user that runs the code. */
export async function giveToSandbox(...paths: string[]): Promise<void> {
  if (sandboxUid === undefined) return;
  for (const path of paths) await chown(path, sandboxUid, sandboxUid);
}

/** Read a file produced by user code, refusing links that lead outside its folder. */
export async function readSandboxFile(path: string, root: string): Promise<Buffer> {
  const handle = await open(path, "r");
  try {
    if (process.platform === "linux") {
      const actual = await realpath(`/proc/self/fd/${handle.fd}`);
      if (!actual.startsWith(await realpath(root) + sep)) throw new Error("File is outside the output folder.");
    }
    return await handle.readFile();
  } finally {
    await handle.close();
  }
}
